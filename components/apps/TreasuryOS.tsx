'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Landmark, 
  ArrowUpRight, 
  ArrowDownRight, 
  RefreshCcw, 
  Plus, 
  ChevronRight,
  ShieldCheck,
  Zap,
  CreditCard,
  Wallet
} from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '@/lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';

export default function TreasuryOS({ user }: { user: any }) {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 2000);
  };

  const cashData = [
    { name: 'HDFC Bank', balance: 450000, color: '#1e40af' },
    { name: 'ICICI Bank', balance: 280000, color: '#ea580c' },
    { name: 'SVB', balance: 125000, color: '#0284c7' },
    { name: 'Mercury', balance: 85000, color: '#000000' },
  ];

  const forecastData = [
    { day: '30D', inflow: 120000, outflow: 95000 },
    { day: '60D', inflow: 145000, outflow: 110000 },
    { day: '90D', inflow: 160000, outflow: 135000 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500">
              <Landmark size={20} />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-500">TreasuryOS</span>
          </div>
          <h2 className="text-4xl font-black tracking-tighter">Cash Positioning</h2>
          <p className="text-zinc-500">Unified visibility and 30/60/90-day liquidity forecasting.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleSync}
            disabled={isSyncing}
            className="px-4 py-2 bg-zinc-900 rounded-lg text-sm font-medium border border-zinc-800 hover:bg-zinc-800 flex items-center gap-2"
          >
            <RefreshCcw size={16} className={isSyncing ? 'animate-spin' : ''} />
            {isSyncing ? 'Syncing...' : 'Sync Banks'}
          </button>
          <button className="px-4 py-2 bg-white text-black rounded-lg text-sm font-bold hover:bg-zinc-200 flex items-center gap-2">
            <Plus size={16} />
            Connect Bank
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#0f0f0f] p-6 rounded-2xl border border-zinc-800">
          <p className="text-zinc-500 text-sm font-medium">Total Liquidity</p>
          <div className="flex items-baseline gap-2 mt-2">
            <h3 className="text-3xl font-bold tracking-tight">$940,000</h3>
            <span className="text-xs font-bold text-emerald-500">+4.2%</span>
          </div>
        </div>
        <div className="bg-[#0f0f0f] p-6 rounded-2xl border border-zinc-800">
          <p className="text-zinc-500 text-sm font-medium">Burn Rate (Avg)</p>
          <div className="flex items-baseline gap-2 mt-2">
            <h3 className="text-3xl font-bold tracking-tight">$42,500</h3>
            <span className="text-xs font-bold text-rose-500">-1.5%</span>
          </div>
        </div>
        <div className="bg-[#0f0f0f] p-6 rounded-2xl border border-zinc-800">
          <p className="text-zinc-500 text-sm font-medium">Runway</p>
          <div className="flex items-baseline gap-2 mt-2">
            <h3 className="text-3xl font-bold tracking-tight">22.1 Months</h3>
            <span className="text-xs font-bold text-emerald-500">+0.8M</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#0f0f0f] p-8 rounded-3xl border border-zinc-800">
          <h3 className="text-lg font-bold mb-8">Cash Distribution</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cashData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" horizontal={false} />
                <XAxis type="number" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v/1000}k`} />
                <YAxis dataKey="name" type="category" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} width={100} />
                <Tooltip 
                  cursor={{ fill: '#18181b' }}
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Bar dataKey="balance" radius={[0, 4, 4, 0]}>
                  {cashData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0f0f0f] p-8 rounded-3xl border border-zinc-800">
          <h3 className="text-lg font-bold mb-8">Liquidity Forecast</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={forecastData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false} />
                <XAxis dataKey="day" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#525252" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v/1000}k`} />
                <Tooltip 
                  cursor={{ fill: '#18181b' }}
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Bar dataKey="inflow" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="outflow" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-[#0f0f0f] p-8 rounded-3xl border border-zinc-800">
        <h3 className="text-lg font-bold mb-6">Connected Accounts</h3>
        <div className="space-y-4">
          {[
            { name: 'HDFC Bank - Current', acc: '**** 4291', balance: '$450,000', status: 'Connected', icon: Landmark },
            { name: 'ICICI Bank - Savings', acc: '**** 8821', balance: '$280,000', status: 'Connected', icon: Landmark },
            { name: 'Mercury - Operating', acc: '**** 1102', balance: '$85,000', status: 'Connected', icon: Wallet },
            { name: 'SVB - Venture Debt', acc: '**** 5567', balance: '$125,000', status: 'Syncing', icon: Landmark },
          ].map((acc, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800 hover:bg-zinc-800/50 transition-colors cursor-pointer group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-white transition-colors">
                  <acc.icon size={24} />
                </div>
                <div>
                  <p className="font-bold">{acc.name}</p>
                  <p className="text-xs text-zinc-500">{acc.acc}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold">{acc.balance}</p>
                <div className="flex items-center gap-1 justify-end">
                  <div className={`w-1.5 h-1.5 rounded-full ${acc.status === 'Connected' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                  <span className="text-[10px] text-zinc-500 uppercase tracking-widest">{acc.status}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
