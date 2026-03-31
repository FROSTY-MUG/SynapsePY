'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  FileText, 
  Zap, 
  BarChart3, 
  Plus, 
  ChevronRight,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '@/lib/firebase';
import { collection, query, where, onSnapshot, addDoc, orderBy } from 'firebase/firestore';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';

export default function BudgetBrain({ user }: { user: any }) {
  const [forecasts, setForecasts] = useState<any[]>([]);
  const [activeScenario, setActiveScenario] = useState('Base Case');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (user?.orgId) {
      const q = query(
        collection(db, 'forecasts'),
        where('orgId', '==', user.orgId),
        orderBy('createdAt', 'desc')
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setForecasts(data);
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'forecasts');
      });

      return () => unsubscribe();
    }
  }, [user?.orgId]);

  const generateBoardPack = async () => {
    setIsGenerating(true);
    // Simulate AI generation
    setTimeout(() => {
      setIsGenerating(false);
      alert('Board pack narrative generated successfully!');
    }, 2000);
  };

  const chartData = [
    { month: 'Jan', actual: 4000, forecast: 4000 },
    { month: 'Feb', actual: 3000, forecast: 3200 },
    { month: 'Mar', actual: 2000, forecast: 2500 },
    { month: 'Apr', actual: 2780, forecast: 2800 },
    { month: 'May', actual: 1890, forecast: 2100 },
    { month: 'Jun', actual: 2390, forecast: 2500 },
    { month: 'Jul', actual: 3490, forecast: 3600 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-500">
              <TrendingUp size={20} />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-500">BudgetBrain</span>
          </div>
          <h2 className="text-4xl font-black tracking-tighter">Rolling Forecasts</h2>
          <p className="text-zinc-500">AI-powered predictive modeling and scenario planning.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={generateBoardPack}
            disabled={isGenerating}
            className="px-4 py-2 bg-zinc-900 rounded-lg text-sm font-medium border border-zinc-800 hover:bg-zinc-800 flex items-center gap-2"
          >
            {isGenerating ? <Sparkles size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {isGenerating ? 'Generating...' : 'Generate Board Pack'}
          </button>
          <button className="px-4 py-2 bg-white text-black rounded-lg text-sm font-bold hover:bg-zinc-200 flex items-center gap-2">
            <Plus size={16} />
            New Scenario
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#0f0f0f] p-8 rounded-3xl border border-zinc-800">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-lg font-bold">Revenue Variance Analysis</h3>
              <div className="flex bg-zinc-900 p-1 rounded-lg">
                {['Base Case', 'Optimistic', 'Pessimistic'].map(s => (
                  <button 
                    key={s}
                    onClick={() => setActiveScenario(s)}
                    className={`px-3 py-1 text-xs rounded-md transition-colors ${activeScenario === s ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false} />
                  <XAxis dataKey="month" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#525252" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="actual" stroke="#6366f1" fillOpacity={1} fill="url(#colorActual)" strokeWidth={3} />
                  <Area type="monotone" dataKey="forecast" stroke="#a855f7" fillOpacity={0} strokeDasharray="5 5" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#0f0f0f] p-6 rounded-2xl border border-zinc-800">
              <h4 className="text-sm font-bold text-zinc-500 mb-4">What-If Scenario: 20% Churn Spike</h4>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Runway Impact</span>
                  <span className="text-rose-500 font-bold">-4.2 Months</span>
                </div>
                <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden">
                  <div className="bg-rose-500 h-full w-[70%]" />
                </div>
                <p className="text-xs text-zinc-500 italic">&quot;AI suggests immediate vendor consolidation to offset cash burn.&quot;</p>
              </div>
            </div>
            <div className="bg-[#0f0f0f] p-6 rounded-2xl border border-zinc-800">
              <h4 className="text-sm font-bold text-zinc-500 mb-4">What-If Scenario: Series B Funding</h4>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Hiring Capacity</span>
                  <span className="text-emerald-500 font-bold">+12 Headcount</span>
                </div>
                <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full w-[85%]" />
                </div>
                <p className="text-xs text-zinc-500 italic">&quot;Marketing spend can scale 3x with maintained CAC efficiency.&quot;</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-[#0f0f0f] p-6 rounded-2xl border border-zinc-800">
            <h3 className="text-lg font-bold mb-4">Board Pack Narratives</h3>
            <div className="space-y-4">
              {[
                { title: 'Q1 Revenue Commentary', date: '2 hours ago', status: 'Draft' },
                { title: 'Burn Rate Analysis', date: 'Yesterday', status: 'Final' },
                { title: 'Unit Economics Update', date: '3 days ago', status: 'Final' },
              ].map((doc, i) => (
                <div key={i} className="flex items-center justify-between p-3 hover:bg-zinc-900 rounded-xl transition-colors cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <FileText size={18} className="text-zinc-500" />
                    <div>
                      <p className="text-sm font-medium">{doc.title}</p>
                      <p className="text-[10px] text-zinc-500">{doc.date}</p>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-zinc-700 group-hover:text-white transition-colors" />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-900/20 to-purple-900/20 p-6 rounded-2xl border border-indigo-500/20">
            <div className="flex items-center gap-2 mb-4">
              <Zap size={18} className="text-indigo-400" />
              <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest">AI Insights</h3>
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed">
              &quot;Based on current burn, you will need to initiate fundraising by <span className="text-white font-bold">August 2026</span>. 
              Reducing cloud infra spend by 15% could extend runway by 2.5 weeks.&quot;
            </p>
            <button className="mt-4 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors">
              View Detailed Optimization Plan →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
