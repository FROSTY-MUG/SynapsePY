'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  FileText, 
  Zap, 
  BarChart3, 
  Plus, 
  ChevronRight,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Filter,
  Calendar,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Info,
  Activity,
  ShieldAlert
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  BarChart,
  Bar,
  Cell,
  Legend
} from 'recharts';
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY || '' });

interface FinancialData {
  month: string;
  actual: number;
  budget: number;
  forecast: number;
}

const MOCK_DATA: FinancialData[] = [
  { month: 'Jan', actual: 420000, budget: 400000, forecast: 410000 },
  { month: 'Feb', actual: 380000, budget: 410000, forecast: 390000 },
  { month: 'Mar', actual: 450000, budget: 420000, forecast: 440000 },
  { month: 'Apr', actual: 480000, budget: 430000, forecast: 470000 },
  { month: 'May', actual: 460000, budget: 440000, forecast: 465000 },
  { month: 'Jun', actual: 510000, budget: 450000, forecast: 500000 },
];

export default function AIFPNAStudio({ user }: { user: any }) {
  const [data, setData] = useState<FinancialData[]>(MOCK_DATA);
  const [narrative, setNarrative] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<'revenue' | 'opex' | 'ebitda'>('revenue');
  const [scenario, setScenario] = useState<'base' | 'rate_hike' | 'inflation'>('base');

  const adjustedData = useMemo(() => {
    return data.map(item => {
      let fCast = item.forecast;
      if (scenario === 'rate_hike') fCast = item.forecast * 0.92; // 8% drag
      if (scenario === 'inflation') fCast = item.forecast * 0.95; // 5% drag
      return { ...item, forecast: fCast };
    });
  }, [data, scenario]);

  // Calculate Variances using adjustedData
  const varianceData = useMemo(() => {
    return adjustedData.map(item => ({
      ...item,
      budgetVariance: item.actual - item.budget,
      budgetVariancePct: ((item.actual - item.budget) / item.budget) * 100,
      forecastVariance: item.actual - item.forecast,
      forecastVariancePct: ((item.actual - item.forecast) / item.forecast) * 100,
    }));
  }, [adjustedData]);

  const totals = useMemo(() => {
    const actual = adjustedData.reduce((acc, curr) => acc + curr.actual, 0);
    const budget = adjustedData.reduce((acc, curr) => acc + curr.budget, 0);
    const forecast = adjustedData.reduce((acc, curr) => acc + curr.forecast, 0);
    return {
      actual,
      budget,
      forecast,
      variance: actual - budget,
      variancePct: ((actual - budget) / budget) * 100
    };
  }, [adjustedData]);

  const generateNarrative = async () => {
    setIsGenerating(true);
    try {
      const prompt = `
        As a Senior FP&A Manager, analyze the following financial data for the last 6 months:
        ${JSON.stringify(varianceData)}
        
        Total Actual: $${totals.actual.toLocaleString()}
        Total Budget: $${totals.budget.toLocaleString()}
        Total Variance: $${totals.variance.toLocaleString()} (${totals.variancePct.toFixed(2)}%)
        
        Provide a concise, professional executive summary including:
        1. Key drivers of the variance.
        2. Risks and opportunities for the next quarter.
        3. Strategic recommendations.
        Format with clear headings and bullet points.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      setNarrative(response.text || 'Failed to generate narrative.');
    } catch (error) {
      console.error('Error generating narrative:', error);
      setNarrative('Error generating narrative. Please check your API key.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-20">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500">
              <BarChart3 size={20} />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-500">FP&A Intelligence (AOT Active)</span>
          </div>
          <h2 className="text-5xl font-black tracking-tighter leading-none mb-2">FP&A AOT STUDIO</h2>
          <p className="text-zinc-500 max-w-md">Ahead Of Time (AOT) anomaly tracking, rolling forecasts, and scenario stress-testing.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={generateNarrative}
            disabled={isGenerating}
            className="px-6 py-3 bg-emerald-500 text-black rounded-xl text-sm font-black hover:bg-emerald-400 transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95 disabled:opacity-50"
          >
            {isGenerating ? <RefreshCw size={18} className="animate-spin" /> : <Sparkles size={18} />}
            {isGenerating ? 'ANALYZING...' : 'GENERATE NARRATIVE'}
          </button>
          <button className="px-6 py-3 bg-zinc-900 text-white border border-zinc-800 rounded-xl text-sm font-bold hover:bg-zinc-800 transition-all flex items-center gap-2 active:scale-95">
            <Download size={18} />
            EXPORT PACK
          </button>
        </div>
      </div>

      {/* KPI Ribbon */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Actual Revenue', value: `$${(totals.actual / 1000000).toFixed(2)}M`, sub: 'YTD Performance', icon: TrendingUp, color: 'text-white' },
          { label: 'Budget Variance', value: `$${(totals.variance / 1000).toFixed(1)}K`, sub: `${totals.variancePct > 0 ? '+' : ''}${totals.variancePct.toFixed(1)}% vs Budget`, icon: ArrowUpRight, color: totals.variance >= 0 ? 'text-emerald-500' : 'text-rose-500' },
          { label: 'Forecast Accuracy', value: '98.4%', sub: 'Last 3 Months', icon: CheckCircle2, color: 'text-indigo-400' },
          { label: 'Projected Runway', value: '18.4 Mo', sub: 'At Current Burn', icon: Calendar, color: 'text-amber-400' },
        ].map((kpi, i) => (
          <div key={i} className="bg-[#0f0f0f] p-6 rounded-2xl border border-zinc-800/50 hover:border-zinc-700 transition-colors group">
            <div className="flex justify-between items-start mb-4">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{kpi.label}</span>
              <kpi.icon size={16} className="text-zinc-700 group-hover:text-zinc-400 transition-colors" />
            </div>
            <div className={`text-3xl font-black tracking-tighter ${kpi.color}`}>{kpi.value}</div>
            <div className="text-[10px] text-zinc-500 mt-1 font-medium">{kpi.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Analysis Chart */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#0f0f0f] p-8 rounded-3xl border border-zinc-800/50 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
              <BarChart3 size={200} />
            </div>
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 relative z-10">
              <div>
                <h3 className="text-xl font-bold tracking-tight">Financial Performance Trend</h3>
                <p className="text-xs text-zinc-500">Actuals vs. Budget vs. Rolling Forecast</p>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800 self-end">
                  {(['revenue', 'opex', 'ebitda'] as const).map(m => (
                    <button 
                      key={m}
                      onClick={() => setSelectedMetric(m)}
                      className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${selectedMetric === m ? 'bg-zinc-800 text-white shadow-inner' : 'text-zinc-500 hover:text-zinc-300'}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                
                {/* AOT Scenario Toggles */}
                <div className="flex bg-rose-500/10 p-1 rounded-xl border border-rose-500/20 self-end">
                  <span className="text-[10px] font-black uppercase text-rose-500 px-3 py-2 flex items-center gap-1">
                    <Activity size={12} /> AOT Stress Test
                  </span>
                  {[
                    { id: 'base', label: 'Base' },
                    { id: 'rate_hike', label: 'Fed +50bps' },
                    { id: 'inflation', label: 'CPI Spike' }
                  ].map(scen => (
                    <button 
                      key={scen.id}
                      onClick={() => setScenario(scen.id as 'base' | 'rate_hike' | 'inflation')}
                      className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all ${scenario === scen.id ? 'bg-rose-500 text-white shadow-[0_0_10px_rgba(244,63,94,0.5)]' : 'text-rose-500/60 hover:text-rose-400'}`}
                    >
                      {scen.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="h-[400px] w-full relative z-10">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={varianceData}>
                  <defs>
                    <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorBudget" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false} />
                  <XAxis 
                    dataKey="month" 
                    stroke="#525252" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false} 
                    dy={10}
                    fontFamily="var(--font-mono)"
                  />
                  <YAxis 
                    stroke="#525252" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(v) => `$${v/1000}k`}
                    fontFamily="var(--font-mono)"
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)' }}
                    itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                    labelStyle={{ color: '#71717a', marginBottom: '8px', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase' }}
                  />
                  <Legend verticalAlign="top" align="right" height={36} iconType="circle" />
                  <Area 
                    name="Actual"
                    type="monotone" 
                    dataKey="actual" 
                    stroke="#10b981" 
                    fillOpacity={1} 
                    fill="url(#colorActual)" 
                    strokeWidth={4} 
                    animationDuration={2000}
                  />
                  <Area 
                    name="Budget"
                    type="monotone" 
                    dataKey="budget" 
                    stroke="#6366f1" 
                    fillOpacity={1} 
                    fill="url(#colorBudget)" 
                    strokeWidth={2} 
                    strokeDasharray="5 5"
                  />
                  <Line 
                    name="Forecast"
                    type="monotone" 
                    dataKey="forecast" 
                    stroke="#f59e0b" 
                    strokeWidth={2} 
                    dot={{ r: 4, fill: '#f59e0b', strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Variance Table */}
          <div className="bg-[#0f0f0f] rounded-3xl border border-zinc-800/50 overflow-hidden">
            <div className="p-6 border-bottom border-zinc-800 flex justify-between items-center">
              <h3 className="text-lg font-bold">Variance Analysis Table</h3>
              <div className="flex gap-2">
                <button className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-500 transition-colors">
                  <Filter size={16} />
                </button>
                <button className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-500 transition-colors">
                  <Download size={16} />
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-900/50">
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 border-b border-zinc-800">Month</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 border-b border-zinc-800">Actual</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 border-b border-zinc-800">Budget</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 border-b border-zinc-800">Variance ($)</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 border-b border-zinc-800">Variance (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50">
                  {varianceData.map((row, i) => (
                    <tr key={i} className="hover:bg-zinc-900/30 transition-colors group">
                      <td className="px-6 py-4 font-mono text-sm">{row.month}</td>
                      <td className="px-6 py-4 font-bold text-sm">${row.actual.toLocaleString()}</td>
                      <td className="px-6 py-4 text-zinc-400 text-sm">${row.budget.toLocaleString()}</td>
                      <td className={`px-6 py-4 text-sm font-bold ${row.budgetVariance >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {row.budgetVariance >= 0 ? '+' : ''}{row.budgetVariance.toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-black ${row.budgetVariancePct >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {row.budgetVariancePct >= 0 ? '+' : ''}{row.budgetVariancePct.toFixed(1)}%
                          </span>
                          <div className="flex-1 h-1.5 w-16 bg-zinc-800 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${row.budgetVariancePct >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                              style={{ width: `${Math.min(Math.abs(row.budgetVariancePct) * 5, 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar: AI Narrative & Insights */}
        <div className="space-y-6">
          <div className="bg-[#0f0f0f] rounded-3xl border border-zinc-800/50 flex flex-col h-full">
            <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-emerald-400" />
                <h3 className="text-lg font-bold">AI Narrative</h3>
              </div>
              {isGenerating && (
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Generating</span>
                </div>
              )}
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto max-h-[600px] custom-scrollbar">
              <AnimatePresence mode="wait">
                {narrative ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="prose prose-invert prose-sm max-w-none"
                  >
                    <div className="whitespace-pre-wrap text-zinc-300 leading-relaxed font-medium">
                      {narrative}
                    </div>
                  </motion.div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 text-center space-y-4">
                    <div className="p-4 bg-zinc-900 rounded-full text-zinc-700">
                      <FileText size={40} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-zinc-400">No Narrative Generated</p>
                      <p className="text-xs text-zinc-600 mt-1">Click the button above to analyze your financial data.</p>
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {narrative && (
              <div className="p-6 border-t border-zinc-800 bg-zinc-900/20">
                <button className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2">
                  <Download size={14} />
                  SAVE TO BOARD PACK
                </button>
              </div>
            )}
          </div>

          {/* Optimization Alerts */}
          <div className="bg-gradient-to-br from-emerald-900/20 to-teal-900/20 p-6 rounded-3xl border border-emerald-500/20">
            <div className="flex items-center gap-2 mb-4">
              <Zap size={18} className="text-emerald-400" />
              <h3 className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em]">Optimization Alert</h3>
            </div>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="mt-1">
                  <AlertCircle size={16} className="text-amber-500" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">OpEx Efficiency Gap</p>
                  <p className="text-xs text-zinc-400 mt-1">Cloud infrastructure costs are trending 12% above forecast. AI suggests rightsizing 4 instances.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="mt-1">
                  <Info size={16} className="text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Revenue Opportunity</p>
                  <p className="text-xs text-zinc-400 mt-1">Expansion revenue from Tier 2 accounts is accelerating. Consider increasing CSM focus here.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #27272a;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #3f3f46;
        }
      `}</style>
    </div>
  );
}
