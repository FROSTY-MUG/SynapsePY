'use client';

import React, { useState, useEffect } from 'react';
import { getStockPrice } from '@/app/actions/stocks';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Bell,
  TrendingUp,
  DollarSign,
  Users,
  Briefcase,
  Landmark,
  Activity,
  ShieldAlert,
  CreditCard
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import StockAnalysisWidget from '@/components/apps/dashboard/StockAnalysisWidget';

// Mock Data
const spendData = [
  { month: 'Jan', spend: 4000 },
  { month: 'Feb', spend: 3000 },
  { month: 'Mar', spend: 5000 },
  { month: 'Apr', spend: 2780 },
  { month: 'May', spend: 1890 },
  { month: 'Jun', spend: 2390 },
];

const stockData = {
  'AAPL': [{ time: '10:00', price: 150 }, { time: '11:00', price: 152 }, { time: '12:00', price: 151 }, { time: '13:00', price: 155 }],
  'GOOGL': [{ time: '10:00', price: 2800 }, { time: '11:00', price: 2810 }, { time: '12:00', price: 2805 }, { time: '13:00', price: 2820 }],
};

export default function Dashboard({ user, liveFeed }: { user: any, liveFeed: any[] }) {
  const [selectedStock, setSelectedStock] = useState('AAPL');
  const [currency, setCurrency] = useState('USD');
  const [timeframe, setTimeframe] = useState('6M');
  const [category, setCategory] = useState('All');
  const [stockPrices, setStockPrices] = useState<Record<string, any>>({});
  useEffect(() => {
    const stocks = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'NVDA'];
    async function fetchPrices() {
      const prices: Record<string, any> = {};
      for (const symbol of stocks) {
        const data = await getStockPrice(symbol);
        if (data) prices[symbol] = data;
      }
      setStockPrices(prices);
    }
    fetchPrices();
  }, []);

  const filteredSpendData = spendData.filter(d => {
    // Mock filtering logic
    return true;
  });

  const exchangeRates: Record<string, number> = {
    'USD': 1,
    'EUR': 0.92,
    'GBP': 0.79,
    'JPY': 151.2,
    'INR': 83.4,
    'CAD': 1.35,
    'AUD': 1.52,
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black tracking-tighter">Blackrock Control Center</h2>
          <p className="text-zinc-500 text-sm font-medium">Real-time macro equity, operational liquidity, and FinCortex insights.</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-zinc-900 rounded-lg text-sm font-medium border border-zinc-800 hover:bg-zinc-800 transition-colors">Export Report</button>
          {user?.role !== 'viewer' && (
            <button className="px-4 py-2 bg-white text-black rounded-lg text-sm font-bold hover:bg-zinc-200 transition-colors">New Transaction</button>
          )}
        </div>
      </div>

      {/* Financial Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'EBITDA (TTM)', value: '$482.4M', icon: TrendingUp, positive: true, change: '+12.4%' },
          { label: 'Total Equity', value: '$1.8B', icon: Landmark, positive: true, change: '+5.2%' },
          { label: 'Quick Ratio', value: '1.42', icon: Activity, positive: false, change: '-0.08' },
          { label: 'Active Employees', value: '14,242', icon: Users, positive: true, change: '+124 YTD' },
        ].map((stat, i) => (
          <div key={i} className="bg-black/40 backdrop-blur-xl p-6 rounded-2xl border border-white/5 hover:border-white/20 transition-all shadow-[0_4px_24px_rgba(0,0,0,0.4)] relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <stat.icon size={80} />
            </div>
            <div className="flex justify-between items-start mb-2 relative z-10">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-zinc-900 rounded-lg">
                  <stat.icon size={16} className="text-zinc-400" />
                </div>
                <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest">{stat.label}</p>
              </div>
              <span className={`text-[10px] font-black px-2 py-1 rounded-full ${stat.positive ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                {stat.change}
              </span>
            </div>
            <h3 className="text-3xl font-black tracking-tighter relative z-10 mt-4">{stat.value}</h3>
          </div>
        ))}
      </div>

      {/* Charts & Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Spend Analysis Chart */}
        <div className="lg:col-span-2 bg-black/20 backdrop-blur-md p-8 rounded-3xl border border-white/5 h-[400px] shadow-[0_4px_24px_rgba(0,0,0,0.2)]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold">Spend Analysis</h3>
            <div className="flex gap-2">
              <select 
                className="bg-zinc-900 text-xs p-2 rounded border border-zinc-800"
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
              >
                <option value="1M">1 Month</option>
                <option value="3M">3 Months</option>
                <option value="6M">6 Months</option>
              </select>
              <select 
                className="bg-zinc-900 text-xs p-2 rounded border border-zinc-800"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="All">All Categories</option>
                <option value="Software">Software</option>
                <option value="Travel">Travel</option>
                <option value="Marketing">Marketing</option>
              </select>
            </div>
          </div>
          <ResponsiveContainer width="100%" height="80%">
            <BarChart data={filteredSpendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="month" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip contentStyle={{ backgroundColor: '#000', border: '1px solid #333' }} />
              <Bar dataKey="spend" fill="#fff" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Stock Analysis & Currency */}
        <div className="space-y-6">
          <StockAnalysisWidget />

          <div className="bg-gradient-to-br from-indigo-900/20 to-purple-900/20 backdrop-blur-2xl p-6 rounded-3xl border border-indigo-500/20 shadow-[0_4px_24px_rgba(0,0,0,0.2)]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black text-sm uppercase tracking-widest text-indigo-400 flex items-center gap-2">
                <CreditCard size={16} /> Zaggle Spend Intel
              </h3>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
              </span>
            </div>
            
            <div className="space-y-4">
              <div className="p-3 bg-black/40 rounded-xl border border-white/5 flex justify-between items-center">
                <div>
                  <p className="text-xs text-zinc-400 font-bold uppercase">Active Corp Cards</p>
                  <p className="text-xl font-black">2,491</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-zinc-400 font-bold uppercase">Pending Appr</p>
                  <p className="text-xl font-black text-amber-500">14</p>
                </div>
              </div>
              
              <div className="p-3 bg-rose-500/10 rounded-xl border border-rose-500/20">
                <div className="flex items-center gap-2 mb-1">
                  <ShieldAlert size={14} className="text-rose-500" />
                  <p className="text-xs font-bold text-rose-500 uppercase">Anomaly Detected</p>
                </div>
                <p className="text-xs text-zinc-300">Multiple out-of-policy weekend SaaS charges on Card ending in #4091 (Sales Dept).</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Transaction Stream */}
      <div className="bg-black/20 backdrop-blur-md p-8 rounded-3xl border border-white/5 h-[400px] flex flex-col shadow-[0_4px_24px_rgba(0,0,0,0.2)]">
        <h3 className="text-lg font-bold mb-6">Live Transaction Stream</h3>
        <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
          {liveFeed && liveFeed.length === 0 ? (
            <div className="h-full flex items-center justify-center text-zinc-600 italic">
              Waiting for live data...
            </div>
          ) : (
            liveFeed?.map((tx: any) => (
              <div key={tx.id} className="flex items-center justify-between p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800 hover:bg-zinc-900 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'inflow' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                    {tx.type === 'inflow' ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
                  </div>
                  <div>
                    <p className="text-sm font-bold">{tx.vendor || tx.category}</p>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest">{tx.status}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-bold ${tx.type === 'inflow' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {tx.type === 'inflow' ? '+' : '-'}${tx.amount.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-zinc-600">{new Date(tx.timestamp).toLocaleTimeString()}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
