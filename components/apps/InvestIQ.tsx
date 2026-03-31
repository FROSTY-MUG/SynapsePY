'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  RefreshCcw, 
  Plus, 
  ChevronRight,
  ShieldCheck,
  Zap,
  CreditCard,
  Wallet,
  BarChart3,
  PieChart,
  Target
} from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '@/lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';

export default function InvestIQ({ user }: { user: any }) {
  const [investments, setInvestments] = useState<any[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSweepSync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 2000);
  };

  const yieldData = [
    { month: 'Jan', yield: 4.2 },
    { month: 'Feb', yield: 4.5 },
    { month: 'Mar', yield: 4.8 },
    { month: 'Apr', yield: 5.1 },
    { month: 'May', yield: 5.4 },
    { month: 'Jun', yield: 5.8 },
  ];

  const ladderData = [
    { instrument: 'FD - HDFC', amount: '$120,000', yield: '7.2%', maturity: 'June 15, 2026' },
    { instrument: 'Liquid Fund - ICICI', amount: '$85,000', yield: '6.8%', maturity: 'Daily' },
    { instrument: 'T-Bills', amount: '$250,000', yield: '6.5%', maturity: 'Sept 30, 2026' },
    { instrument: 'Corporate Bond', amount: '$150,000', yield: '8.1%', maturity: 'Dec 12, 2026' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-purple-500/10 rounded-lg text-purple-500">
              <TrendingUp size={20} />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-purple-500">InvestIQ</span>
          </div>
          <h2 className="text-4xl font-black tracking-tighter">Yield Optimization</h2>
          <p className="text-zinc-500">Idle cash management and mutual fund sweep automation.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleSweepSync}
            disabled={isSyncing}
            className="px-4 py-2 bg-zinc-900 rounded-lg text-sm font-medium border border-zinc-800 hover:bg-zinc-800 flex items-center gap-2"
          >
            <RefreshCcw size={16} className={isSyncing ? 'animate-spin' : ''} />
            {isSyncing ? 'Syncing Sweeps...' : 'Sync Sweeps'}
          </button>
          <button className="px-4 py-2 bg-white text-black rounded-lg text-sm font-bold hover:bg-zinc-200 flex items-center gap-2">
            <Plus size={16} />
            New Investment
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#0f0f0f] p-6 rounded-2xl border border-zinc-800">
          <p className="text-zinc-500 text-sm font-medium">Invested Capital</p>
          <div className="flex items-baseline gap-2 mt-2">
            <h3 className="text-3xl font-bold tracking-tight">$605,000</h3>
            <span className="text-xs font-bold text-emerald-500">+12.4%</span>
          </div>
        </div>
        <div className="bg-[#0f0f0f] p-6 rounded-2xl border border-zinc-800">
          <p className="text-zinc-500 text-sm font-medium">Weighted Avg. Yield</p>
          <div className="flex items-baseline gap-2 mt-2">
            <h3 className="text-3xl font-bold tracking-tight">7.12%</h3>
            <span className="text-xs font-bold text-emerald-500">+0.42%</span>
          </div>
        </div>
        <div className="bg-[#0f0f0f] p-6 rounded-2xl border border-zinc-800">
          <p className="text-zinc-500 text-sm font-medium">Projected Annual Income</p>
          <div className="flex items-baseline gap-2 mt-2">
            <h3 className="text-3xl font-bold tracking-tight">$43,076</h3>
            <span className="text-xs font-bold text-emerald-500">+$1,200</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#0f0f0f] p-8 rounded-3xl border border-zinc-800">
          <h3 className="text-lg font-bold mb-8">Yield Performance</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={yieldData}>
                <defs>
                  <linearGradient id="colorYield" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false} />
                <XAxis dataKey="month" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#525252" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="yield" stroke="#a855f7" fillOpacity={1} fill="url(#colorYield)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0f0f0f] p-8 rounded-3xl border border-zinc-800">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Zap size={20} className="text-indigo-400" />
            Sweep Automation
          </h3>
          <div className="space-y-4">
            <div className="p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-bold">HDFC Current → Liquid</span>
                <span className="text-xs bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">Active</span>
              </div>
              <p className="text-xs text-zinc-500 mb-3">Sweep any balance above $50k into ICICI Liquid Fund daily.</p>
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-zinc-600 uppercase tracking-widest font-bold">Last Sweep: Yesterday</span>
                <span className="text-sm font-bold text-white">$12,400</span>
              </div>
            </div>
            <div className="p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-bold">Mercury → T-Bills</span>
                <span className="text-xs bg-zinc-800 text-zinc-500 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">Paused</span>
              </div>
              <p className="text-xs text-zinc-500 mb-3">Auto-invest idle cash into 91-day T-Bills weekly.</p>
              <button className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors">Resume Automation →</button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#0f0f0f] p-8 rounded-3xl border border-zinc-800">
        <h3 className="text-lg font-bold mb-6">Maturity Ladder</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-zinc-800 text-xs text-zinc-500 uppercase tracking-widest">
                <th className="pb-4 font-bold">Instrument</th>
                <th className="pb-4 font-bold">Amount</th>
                <th className="pb-4 font-bold">Yield</th>
                <th className="pb-4 font-bold">Maturity Date</th>
                <th className="pb-4 font-bold">Action</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {ladderData.map((row, i) => (
                <tr key={i} className="border-b border-zinc-800/50 hover:bg-zinc-900/30 transition-colors group">
                  <td className="py-4 font-bold">{row.instrument}</td>
                  <td className="py-4">{row.amount}</td>
                  <td className="py-4 text-emerald-500 font-bold">{row.yield}</td>
                  <td className="py-4 text-zinc-400">{row.maturity}</td>
                  <td className="py-4">
                    <button className="text-xs font-bold text-zinc-500 hover:text-white transition-colors">Details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
