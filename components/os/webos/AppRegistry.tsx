'use client';

import React from 'react';
import { 
  LayoutDashboard, 
  CreditCard, 
  FileText, 
  BrainCircuit, 
  Settings, 
  PieChart,
  Landmark,
  ShieldAlert,
  Tag,
  TrendingUp,
  ShoppingBag,
  BarChart3,
  Folder,
  Terminal as TerminalIcon,
  Activity,
  Search,
  Music,
  Keyboard as KeyboardIcon
} from 'lucide-react';

import dynamic from 'next/dynamic';

const Dashboard = dynamic(() => import('@/components/apps/Dashboard'), { ssr: false });
const SpendSense = dynamic(() => import('@/components/apps/SpendSense'), { ssr: false });
const PredictiveAR = dynamic(() => import('@/components/apps/PredictiveAR'), { ssr: false });
const AIBrain = dynamic(() => import('@/components/apps/AIBrain'), { ssr: false });
const BudgetBrain = dynamic(() => import('@/components/apps/BudgetBrain'), { ssr: false });
const TreasuryOS = dynamic(() => import('@/components/apps/TreasuryOS'), { ssr: false });
const TaxPilot = dynamic(() => import('@/components/apps/TaxPilot'), { ssr: false });
const VendorIQ = dynamic(() => import('@/components/apps/VendorIQ'), { ssr: false });
const InvestIQ = dynamic(() => import('@/components/apps/InvestIQ'), { ssr: false });
const DataMarket = dynamic(() => import('@/components/apps/DataMarket'), { ssr: false });
const SettingsApp = dynamic(() => import('@/components/apps/SettingsApp'), { ssr: false });
const AIFPNAStudio = dynamic(() => import('@/components/apps/AIFPNAStudio'), { ssr: false });
const FileExplorer = dynamic(() => import('@/components/apps/FileExplorer'), { ssr: false });
const Terminal = dynamic(() => import('@/components/apps/Terminal'), { ssr: false });
const Calculator = dynamic(() => import('@/components/apps/Calculator'), { ssr: false });
const Calendar = dynamic(() => import('@/components/apps/Calendar'), { ssr: false });
const TaskManager = dynamic(() => import('@/components/apps/TaskManager'), { ssr: false });
const GoogleApp = dynamic(() => import('@/components/apps/GoogleApp'), { ssr: false });
const NotesApp = dynamic(() => import('@/components/apps/NotesApp'), { ssr: false });
const VirtualKeyboard = dynamic(() => import('@/components/apps/VirtualKeyboard'), { ssr: false });

export type AppId = 
  | 'dashboard' 
  | 'spendsense' 
  | 'predictivear' 
  | 'budgetbrain' 
  | 'treasury' 
  | 'taxpilot' 
  | 'vendoriq' 
  | 'investiq' 
  | 'datamarket' 
  | 'aibrain' 
  | 'settings' 
  | 'fpnastudio' 
  | 'explorer' 
  | 'terminal' 
  | 'calculator' 
  | 'calendar'
  | 'taskmanager'
  | 'google'
  | 'notes'
  | 'keyboard';

export interface AppDefinition {
  id: AppId;
  name: string;
  icon: any;
  color: string;
  component: React.ComponentType<any>;
}

export const AppRegistry: AppDefinition[] = [
  { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, color: 'bg-blue-500', component: Dashboard },
  { id: 'spendsense', name: 'SpendSense', icon: CreditCard, color: 'bg-emerald-500', component: SpendSense },
  { id: 'predictivear', name: 'PredictiveAR', icon: FileText, color: 'bg-amber-500', component: PredictiveAR },
  { id: 'budgetbrain', name: 'BudgetBrain', icon: PieChart, color: 'bg-purple-500', component: BudgetBrain },
  { id: 'treasury', name: 'TreasuryOS', icon: Landmark, color: 'bg-indigo-500', component: TreasuryOS },
  { id: 'taxpilot', name: 'TaxPilot', icon: ShieldAlert, color: 'bg-rose-500', component: TaxPilot },
  { id: 'vendoriq', name: 'VendorIQ', icon: Tag, color: 'bg-teal-500', component: VendorIQ },
  { id: 'investiq', name: 'InvestIQ', icon: TrendingUp, color: 'bg-cyan-500', component: InvestIQ },
  { id: 'datamarket', name: 'DataMarket', icon: ShoppingBag, color: 'bg-pink-500', component: DataMarket },
  { id: 'fpnastudio', name: 'FP&A Studio', icon: BarChart3, color: 'bg-orange-500', component: AIFPNAStudio },
  { id: 'explorer', name: 'File Explorer', icon: Folder, color: 'bg-blue-600', component: FileExplorer },
  { id: 'terminal', name: 'Terminal', icon: TerminalIcon, color: 'bg-zinc-800', component: Terminal },
  { id: 'calculator', name: 'Calculator', icon: PieChart, color: 'bg-emerald-600', component: Calculator },
  { id: 'calendar', name: 'Calendar', icon: LayoutDashboard, color: 'bg-rose-600', component: Calendar },
  { id: 'taskmanager', name: 'Task Manager', icon: Activity, color: 'bg-zinc-700', component: TaskManager },
  { id: 'google', name: 'Google', icon: Search, color: 'bg-white', component: GoogleApp },
  { id: 'notes', name: 'Notes', icon: FileText, color: 'bg-amber-600', component: NotesApp },
  { id: 'keyboard', name: 'Virtual Keyboard', icon: KeyboardIcon, color: 'bg-zinc-700', component: VirtualKeyboard },
  { id: 'aibrain', name: 'AI Brain', icon: BrainCircuit, color: 'bg-violet-500', component: AIBrain },
  { id: 'settings', name: 'Settings', icon: Settings, color: 'bg-zinc-500', component: SettingsApp },
];
