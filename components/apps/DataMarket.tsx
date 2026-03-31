'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ShoppingBag, 
  TrendingUp, 
  Users, 
  BarChart3, 
  Search, 
  Filter, 
  Download, 
  Plus, 
  ChevronRight,
  Globe,
  Lock,
  Zap,
  Tag
} from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '@/lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  ResponsiveContainer,
  Tooltip
} from 'recharts';

export default function DataMarket({ user }: { user: any }) {
  const [benchmarks, setBenchmarks] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const radarData = [
    { subject: 'Burn Rate', A: 120, B: 110, fullMark: 150 },
    { subject: 'CAC', A: 98, B: 130, fullMark: 150 },
    { subject: 'LTV', A: 86, B: 130, fullMark: 150 },
    { subject: 'Churn', A: 99, B: 100, fullMark: 150 },
    { subject: 'Growth', A: 85, B: 90, fullMark: 150 },
    { subject: 'DSO', A: 65, B: 85, fullMark: 150 },
  ];

  const datasets = [
    { name: 'SaaS Series B Benchmarks', category: 'SaaS', price: 'Free', providers: '1.2k Orgs', icon: Globe },
    { name: 'Fintech Unit Economics', category: 'Fintech', price: '$299/mo', providers: '450 Orgs', icon: Zap },
    { name: 'E-commerce Logistics Costs', category: 'E-commerce', price: '$499/mo', providers: '890 Orgs', icon: ShoppingBag },
    { name: 'Healthtech Compliance Spend', category: 'Healthtech', price: 'Free', providers: '210 Orgs', icon: Lock },
  ];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-rose-500/10 rounded-lg text-rose-500">
              <ShoppingBag size={20} />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-rose-500">DataMarket</span>
          </div>
          <h2 className="text-4xl font-black tracking-tighter">Industry Benchmarks</h2>
          <p className="text-zinc-500">Compare your KPIs against anonymized peer data from the Synapse network.</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-zinc-900 rounded-lg text-sm font-medium border border-zinc-800 hover:bg-zinc-800 flex items-center gap-2">
            <Download size={16} />
            Export Benchmark
          </button>
          <button className="px-4 py-2 bg-white text-black rounded-lg text-sm font-bold hover:bg-zinc-200 flex items-center gap-2">
            <Plus size={16} />
            Contribute Data
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#0f0f0f] p-8 rounded-3xl border border-zinc-800">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-bold">Your Org vs. Industry Peer Group</h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-rose-500 rounded-full" />
                <span className="text-xs text-zinc-500">Your Org</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-zinc-700 rounded-full" />
                <span className="text-xs text-zinc-500">Peer Avg</span>
              </div>
            </div>
          </div>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#1f1f1f" />
                <PolarAngleAxis dataKey="subject" stroke="#525252" fontSize={12} />
                <PolarRadiusAxis stroke="#525252" fontSize={10} axisLine={false} tick={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Radar name="Your Org" dataKey="A" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.6} />
                <Radar name="Peer Avg" dataKey="B" stroke="#525252" fill="#525252" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-[#0f0f0f] p-6 rounded-2xl border border-zinc-800">
            <h3 className="text-lg font-bold mb-6">Available Datasets</h3>
            <div className="space-y-4">
              {datasets.map((dataset, i) => (
                <div key={i} className="p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800 hover:bg-zinc-800/50 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-white transition-colors">
                      <dataset.icon size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold">{dataset.name}</p>
                      <p className="text-[10px] text-zinc-500 uppercase tracking-widest">{dataset.category}</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Users size={12} className="text-zinc-600" />
                      <span className="text-[10px] text-zinc-500">{dataset.providers}</span>
                    </div>
                    <span className={`text-xs font-bold ${dataset.price === 'Free' ? 'text-emerald-500' : 'text-white'}`}>
                      {dataset.price}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-6 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-sm font-bold hover:bg-zinc-800 transition-colors">
              Browse All Datasets
            </button>
          </div>

          <div className="bg-gradient-to-br from-rose-900/20 to-pink-900/20 p-6 rounded-2xl border border-rose-500/20">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={18} className="text-rose-400" />
              <h3 className="text-sm font-bold text-rose-400 uppercase tracking-widest">Market Insight</h3>
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed">
              &quot;Your <span className="text-white font-bold">CAC is 24% higher</span> than peers in the SaaS Series B group. AI suggests optimizing your LinkedIn ad spend based on top-performing peer segments.&quot;
            </p>
            <button className="mt-4 text-xs font-bold text-rose-400 hover:text-rose-300 transition-colors">
              Compare Marketing Spend →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
