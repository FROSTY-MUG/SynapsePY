'use server';

import { GoogleGenAI } from "@google/genai";
// import { Pinecone } from '@pinecone-database/pinecone'; // Removed to fix build OOM
import { db } from "@/lib/firebase"; 
import { collection, getDocs, query, where, writeBatch } from "firebase/firestore";

const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY! });

// Mock Pinecone for now to fix build OOM
export async function indexFinancialDataToPinecone(orgId: string) {
  console.log("Pinecone indexing is currently disabled to optimize build memory.");
  return;
}

export async function searchFinancialDataPinecone(queryText: string, orgId: string, topK = 10) {
  console.log("Pinecone search is currently disabled to optimize build memory.");
  return [];
}

export async function embedText(text: string): Promise<number[]> {
  try {
    const response = await ai.models.embedContent({
      model: 'gemini-embedding-2-preview',
      contents: [text],
    });
    return response.embeddings?.[0]?.values || [];
  } catch (error) {
    console.error("Embedding error:", error);
    return [];
  }
}

/* 
// Original functions removed to fix build OOM
export async function originalIndexFinancialDataToPinecone(orgId: string) {
  // ...
}
*/

export async function rerankDocuments(queryText: string, documents: any[]) {
  if (documents.length === 0) return [];
  
  const prompt = `
    You are a financial data reranker. Given a user query and a list of retrieved financial documents, score each document's relevance to the query from 0 to 10.
    Return ONLY a JSON array of objects with 'id' and 'score'.
    
    Query: "${queryText}"
    
    Documents:
    ${documents.map(d => `ID: ${d.id}\nContent: ${JSON.stringify(d.data)}`).join('\n\n')}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
      }
    });
    
    const scores = JSON.parse(response.text || "[]");
    
    // Merge scores back
    const reranked = documents.map(doc => {
      const scoreObj = scores.find((s: any) => s.id === doc.id);
      return { ...doc, rerankScore: scoreObj ? scoreObj.score : 0 };
    });
    
    reranked.sort((a, b) => b.rerankScore - a.rerankScore);
    return reranked;
  } catch (error) {
    console.error("Reranking error:", error);
    return documents; // Fallback to original order
  }
}

export async function answerWithRAG(queryText: string, orgId: string) {
  try {
    // 1. Ensure data is indexed (in a real app, this would be done on write)
    await indexFinancialDataToPinecone(orgId);
    
    // 2. Retrieve top chunks from Pinecone
    const retrievedDocs = await searchFinancialDataPinecone(queryText, orgId, 10);
    
    // 3. Rerank
    const rerankedDocs = await rerankDocuments(queryText, retrievedDocs);
    
    // 4. Take top 3-5 highest signal docs
    const topDocs = rerankedDocs.slice(0, 5);
    
    // 5. Generate answer
    const prompt = `
      You are an AI CFO assistant. Answer the user's query based ONLY on the provided financial context.
      If the context doesn't contain the answer, say "I don't have enough information to answer that based on the current financial records."
      
      Context:
      ${topDocs.map(d => JSON.stringify({ type: d.type, ...d.data })).join('\n\n')}
      
      User Query: ${queryText}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        systemInstruction: "You are a world-class CFO. Provide concise, accurate, and professional answers based on the retrieved data.",
      }
    });
    return response.text || "No response generated.";
  } catch (error: any) {
    console.error("RAG error:", error);
    if (error.message?.includes("PINECONE_API_KEY") || error.message?.includes("PINECONE_INDEX")) {
      return "Pinecone API Key or Index is missing. Please configure it in the environment variables.";
    }
    return "Unable to generate answer at this time.";
  }
}
