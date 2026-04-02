'use server';

import { GoogleGenAI, Type, FunctionDeclaration, ThinkingLevel } from "@google/genai";
import { 
  get_ledger_balance, 
  query_tax_code, 
  flag_transaction,
  get_recent_anomalies,
  calculate
} from "./tools";
import { answerWithRAG } from "./rag";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY! });

const ledgerBalanceTool: FunctionDeclaration = {
  name: "get_ledger_balance",
  description: "Get the ledger balance for a specific category or the total balance.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      orgId: { type: Type.STRING, description: "The organization ID." },
      category: { type: Type.STRING, description: "Optional category to filter by (e.g., 'Software', 'Travel')." }
    },
    required: ["orgId"]
  }
};

const queryTaxCodeTool: FunctionDeclaration = {
  name: "query_tax_code",
  description: "Query the tax rate for a specific state and category.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      state: { type: Type.STRING, description: "The US state code (e.g., 'CA', 'NY')." },
      category: { type: Type.STRING, description: "The expense category (e.g., 'Software', 'Service')." }
    },
    required: ["state", "category"]
  }
};

const flagTransactionTool: FunctionDeclaration = {
  name: "flag_transaction",
  description: "Flag a transaction for review if it looks suspicious or violates policy.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      transactionId: { type: Type.STRING, description: "The ID of the transaction to flag." },
      reason: { type: Type.STRING, description: "The reason for flagging the transaction." }
    },
    required: ["transactionId", "reason"]
  }
};

const getRecentAnomaliesTool: FunctionDeclaration = {
  name: "get_recent_anomalies",
  description: "Get a list of recent transactions that might be anomalies (e.g., large amounts).",
  parameters: {
    type: Type.OBJECT,
    properties: {
      orgId: { type: Type.STRING, description: "The organization ID." }
    },
    required: ["orgId"]
  }
};

const calculateTool: FunctionDeclaration = {
  name: "calculate",
  description: "Perform mathematical calculations.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      expression: { type: Type.STRING, description: "The mathematical expression to evaluate (e.g., '100 * 0.05')." }
    },
    required: ["expression"]
  }
};

const ragTool: FunctionDeclaration = {
  name: "answerWithRAG",
  description: "Retrieve relevant financial documents to answer a query.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: { type: Type.STRING, description: "The user query." },
      orgId: { type: Type.STRING, description: "The organization ID." }
    },
    required: ["query", "orgId"]
  }
};

const tools = [
  {
    functionDeclarations: [
      ledgerBalanceTool,
      queryTaxCodeTool,
      flagTransactionTool,
      getRecentAnomaliesTool,
      calculateTool,
      ragTool
    ]
  }
];

export type AgentType = 'auditor' | 'fpa' | 'treasurer';

export async function orchestrateCFO(query: string, orgId: string, agentType: AgentType = 'fpa', threadId: string) {
  const agentInstructions = {
    auditor: "You are the Auditor Agent. Your goal is to scan for anomalies, policy violations, and suspicious transactions. Use 'get_recent_anomalies' to find issues, 'flag_transaction' to mark them, and 'answerWithRAG' for policy context.",
    fpa: "You are the FP&A Agent. Your goal is to perform variance analysis, forecasting, and budget tracking. Use 'get_ledger_balance' to get financial data, 'query_tax_code' for tax implications, 'calculate' for math, and 'answerWithRAG' for historical context.",
    treasurer: "You are the Treasurer Agent. Your goal is to manage liquidity, bank sweeps, and cash flow. Use 'get_ledger_balance' to check available cash across categories and 'calculate' for cash flow projections."
  };

  const systemInstruction = agentInstructions[agentType] + " You follow the ReAct (Reason-Act) pattern: Think about what to do, take an action by calling a tool, observe the result, and iterate until you can provide a final answer. Always explain your reasoning.";

  // Load state
  const threadRef = doc(db, 'threads', threadId);
  const threadDoc = await getDoc(threadRef);
  let history = threadDoc.exists() ? threadDoc.data().history : [];
  
  // Prune history to keep only the last 10 messages
  if (history.length > 10) {
    history = history.slice(-10);
  }

  try {
    // Determine model and config based on query complexity/agent
    let model = "gemini-3-flash-preview";
    let config: any = {
      systemInstruction,
      tools: [...tools, { googleSearch: {} }],
    };

    if (query.toLowerCase().includes("complex") || query.toLowerCase().includes("analyze")) {
      model = "gemini-3.1-pro-preview";
      config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
    } else if (query.toLowerCase().includes("quick") || query.toLowerCase().includes("status")) {
      model = "gemini-3.1-flash-lite-preview";
    }

    const chat = ai.chats.create({
      model,
      config,
      history
    });

    let response = await chat.sendMessage({ message: `User Query: ${query} (OrgId: ${orgId})` });
    
    // Handle potential tool calls (Logic Loop)
    let iterations = 0;
    const maxIterations = 5;

    while (response.functionCalls && iterations < maxIterations) {
      iterations++;
      const functionResponses = [];

      for (const call of response.functionCalls) {
        let result;
        const args = call.args as Record<string, any> || {};
        
        if (call.name === "get_ledger_balance") {
          result = await get_ledger_balance(args.orgId as string, args.category as string);
        } else if (call.name === "query_tax_code") {
          result = await query_tax_code(args.state as string, args.category as string);
        } else if (call.name === "flag_transaction") {
          result = await flag_transaction(args.transactionId as string, args.reason as string);
        } else if (call.name === "get_recent_anomalies") {
          result = await get_recent_anomalies(args.orgId as string);
        } else if (call.name === "calculate") {
          result = await calculate(args.expression as string);
        } else if (call.name === "answerWithRAG") {
          result = await answerWithRAG(args.query as string, args.orgId as string);
        }
        
        functionResponses.push({
          name: call.name,
          response: { result },
          id: call.id
        });
      }

      response = await chat.sendMessage({
        message: functionResponses.map(res => ({
          functionResponse: res
        }))
      });
    }

    // Save state
    await setDoc(threadRef, { history: await chat.getHistory() }, { merge: true });

    return response.text || "I've processed your request but couldn't generate a final narrative.";
  } catch (error) {
    console.error("Orchestration error:", error);
    return "The AI CFO encountered an error while orchestrating your request.";
  }
}
