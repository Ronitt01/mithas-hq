import React, { useState } from 'react';
import { 
  Product, 
  InventoryItem, 
  ProductionLog, 
  Customer, 
  LedgerEntry, 
  PaymentLog 
} from '../types';
import { 
  IndianRupee, 
  AlertTriangle, 
  TrendingUp, 
  Sparkles, 
  CheckCircle,
  Clock, 
  ArrowUpRight, 
  ArrowRight,
  TrendingDown
} from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardViewProps {
  products: Product[];
  inventory: InventoryItem[];
  production: ProductionLog[];
  customers: Customer[];
  ledger: LedgerEntry[];
  payments: PaymentLog[];
  onNavigateToTab: (tab: string) => void;
  tenantName: string;
}

type ForecastCategory = 'Milk' | 'Paneer' | 'Dahi' | 'Sweets';
type ForecastSeason = 'Standard Week' | 'Raksha Bandhan Rush' | 'Diwali Peak';

export default function DashboardView({
  products,
  inventory,
  production,
  customers,
  ledger,
  onNavigateToTab,
  tenantName
}: DashboardViewProps) {
  const [forecastCategory, setForecastCategory] = useState<ForecastCategory>('Paneer');
  const [selectedSeason, setSelectedSeason] = useState<ForecastSeason>('Raksha Bandhan Rush');

  // Math aggregates based on active tenant records
  const totalOutstanding = ledger.reduce((acc, curr) => {
    if (curr.paymentStatus !== 'Paid') {
      return acc + curr.outstandingAmount;
    }
    return acc;
  }, 0);

  const pendingCustomersCount = ledger.filter(l => l.paymentStatus !== 'Paid').length;

  // Let's compute simulated "Today's Revenue" by aggregating paid items or total supply volume today
  const todaysRevenue = ledger
    .filter(l => l.paymentStatus === 'Paid' || l.paymentStatus === 'Partial')
    .reduce((acc, curr) => {
      // simulate part of it as paid today
      const paidValue = curr.paymentStatus === 'Paid' ? curr.amount : (curr.amount - curr.outstandingAmount);
      return acc + paidValue;
    }, 0);

  // Critical stock level alerts
  const lowStockItems = inventory.filter(item => item.quantity <= item.reorderLevel);
  const criticalStockName = lowStockItems.length > 0 ? lowStockItems[0].name : 'All Stocks Stable';
  const criticalStockQty = lowStockItems.length > 0 ? `${lowStockItems[0].quantity} ${lowStockItems[0].unit}` : 'Healthy';

  // Interactive Demand Prediction matrices
  const forecastDataMap: Record<ForecastCategory, Record<ForecastSeason, number[]>> = {
    Milk: {
      'Standard Week': [280, 295, 310, 290, 330, 420, 390],
      'Raksha Bandhan Rush': [450, 480, 520, 610, 750, 920, 890],
      'Diwali Peak': [600, 650, 720, 800, 950, 1150, 1080]
    },
    Paneer: {
      'Standard Week': [40, 45, 50, 48, 65, 80, 75],
      'Raksha Bandhan Rush': [80, 95, 110, 140, 180, 240, 220],
      'Diwali Peak': [120, 140, 160, 210, 280, 320, 300]
    },
    Dahi: {
      'Standard Week': [100, 110, 115, 105, 130, 160, 150],
      'Raksha Bandhan Rush': [150, 175, 195, 220, 260, 310, 295],
      'Diwali Peak': [200, 220, 250, 280, 340, 420, 390]
    },
    Sweets: {
      'Standard Week': [80, 75, 90, 95, 150, 210, 195],
      'Raksha Bandhan Rush': [180, 210, 260, 350, 480, 680, 620],
      'Diwali Peak': [300, 380, 450, 600, 850, 1200, 1100]
    }
  };

  const activeForecast = forecastDataMap[forecastCategory][selectedSeason];
  const maxForecastVal = Math.max(...activeForecast);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat (Pred)', 'Sun (Pred)'];

  // AI Insights depending on category and festival rush
  const getAIInsight = () => {
    switch(selectedSeason) {
      case 'Raksha Bandhan Rush':
        return `Expected surge in **${forecastCategory} demand (${forecastCategory === 'Paneer' ? '14%' : '22%'})** due to Raksha Bandhan sweets distribution. Increase procurement by **150L raw milk** to protect setup schedules.`;
      case 'Diwali Peak':
        return `⚠️ Highly Critical Cycle: Diwali peak requires a **${forecastCategory === 'Sweets' ? '150%' : '80%'}** uplift. Ensure khoya and sugar contracts are finalized and double shift staffing is active.`;
      default:
        return `Normal baseline week operations. Sweet deliveries represent typical weekend-skewed restaurant schedules. Standard stock-in reorder triggers are active.`;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 select-none">
      {/* Overview Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Today's Revenue */}
        <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-5 flex flex-col justify-between relative overflow-hidden group hover:border-[#6366f1]/40 transition-colors">
          <div>
            <span className="text-[11px] font-bold text-[#71717a] uppercase tracking-wider">Today's Revenue Volume</span>
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-2xl font-bold text-white tracking-tight">₹{todaysRevenue.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs text-emerald-500 font-medium">
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span>+12% compared to historical Tuesday</span>
          </div>
          <div className="absolute right-4 top-4 w-10 h-10 rounded-lg bg-[#18181b] border border-[#27272a] flex items-center justify-center text-[#6366f1]">
            <IndianRupee className="w-5 h-5" />
          </div>
        </div>

        {/* Outstanding Receivables */}
        <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-5 flex flex-col justify-between relative overflow-hidden group hover:border-red-500/30 transition-colors">
          <div>
            <span className="text-[11px] font-bold text-[#71717a] uppercase tracking-wider">Outstanding Receivables</span>
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-2xl font-bold text-white tracking-tight">₹{totalOutstanding.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-red-400 font-medium">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
            <span>{pendingCustomersCount} active buyers with pending ledger lines</span>
          </div>
          <button 
            onClick={() => onNavigateToTab('ledger')}
            className="absolute right-4 top-4 w-10 h-10 rounded-lg bg-[#18181b] border border-[#27272a] flex items-center justify-center text-red-500 cursor-pointer hover:bg-[#27272a] transition-all"
          >
            <ArrowUpRight className="w-5 h-5" />
          </button>
        </div>

        {/* Inventory Critical Alert */}
        <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-5 flex flex-col justify-between relative overflow-hidden group hover:border-[#f97316]/30 transition-colors">
          <div>
            <span className="text-[11px] font-bold text-[#71717a] uppercase tracking-wider">Critical Reorder Item</span>
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-2xl font-bold text-white tracking-tight">{criticalStockName}</span>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs font-medium">
            {lowStockItems.length > 0 ? (
              <span className="text-[#f97316] flex items-center gap-1">
                <AlertTriangle className="w-4 h-4 text-[#f97316] animate-pulse" />
                Trigger point breach at {criticalStockQty} (Low stock)
              </span>
            ) : (
              <span className="text-emerald-500 flex items-center gap-1">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                Raw material channels are comfortable
              </span>
            )}
          </div>
          <button 
            onClick={() => onNavigateToTab('inventory')}
            className="absolute right-4 top-4 w-10 h-10 rounded-lg bg-[#18181b] border border-[#27272a] flex items-center justify-center text-[#f97316] cursor-pointer hover:bg-[#27272a] transition-all"
          >
            <ArrowUpRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Middle Section: Demand Forecasting Chart (Span 2) and Active Production (Span 1) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Demand Forecasting Column */}
        <div className="lg:col-span-2 bg-[#09090b] border border-[#27272a] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-[#71717a] uppercase tracking-wider">Predictive Demand Forecast Engine</span>
                  <span className="px-2 py-0.5 text-[9px] font-bold leading-none bg-emerald-500/10 text-emerald-500 rounded-full select-none uppercase tracking-widest">High Accuracy</span>
                </div>
                <h3 className="text-base font-bold text-white mt-1">Autonomous 7-Day Demands for {forecastCategory}</h3>
              </div>

              {/* Selector Tabs */}
              <div className="flex bg-[#18181b] p-1 rounded-lg border border-[#27272a] self-start sm:self-center text-xs">
                {(['Milk', 'Paneer', 'Dahi', 'Sweets'] as ForecastCategory[]).map(cat => (
                  <button
                    key={cat}
                    onClick={() => setForecastCategory(cat)}
                    className={`px-3 py-1 rounded-md font-medium transition-all cursor-pointer ${
                      forecastCategory === cat 
                        ? 'bg-[#09090b] text-white shadow' 
                        : 'text-[#71717a] hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Sub Filter: Calendar Rush Events */}
            <div className="flex items-center gap-3 mt-4 text-xs border-b border-[#27272a] pb-3">
              <span className="text-[#71717a] font-medium">Calendar Events Context:</span>
              <div className="flex gap-2">
                {(['Standard Week', 'Raksha Bandhan Rush', 'Diwali Peak'] as ForecastSeason[]).map(season => (
                  <button
                    key={season}
                    onClick={() => setSelectedSeason(season)}
                    className={`px-2.5 py-1 rounded border transition-all cursor-pointer ${
                      selectedSeason === season
                        ? 'bg-[#6366f1]/10 text-[#6366f1] border-[#6366f1]/40'
                        : 'bg-transparent text-[#71717a] border-[#27272a] hover:text-[#fafafa]'
                    }`}
                  >
                    {season}
                  </button>
                ))}
              </div>
            </div>

            {/* SVGs Bar Graph columns */}
            <div className="mt-6 flex flex-col justify-end">
              <div className="flex items-end gap-3 sm:gap-6 h-52 pt-4 relative select-none">
                {activeForecast.map((value, idx) => {
                  const isPredicted = idx >= 5; // Sat, Sun are predictions
                  const percentageHeight = (value / maxForecastVal) * 85; // bound size safely

                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center group h-full justify-end">
                      {/* Hover Tooltip tooltip */}
                      <div className="opacity-0 group-hover:opacity-100 absolute -top-1 bg-[#18181b] border border-[#27272a] rounded px-2 py-1 text-[11px] text-white pointer-events-none transition-all font-mono z-10 shadow-lg">
                        {value} {forecastCategory === 'Milk' ? 'L' : forecastCategory === 'Dahi' ? 'Cups' : 'kg'}
                      </div>

                      {/* Animated Column Bar */}
                      <div className="w-full relative rounded-t-lg overflow-hidden flex items-end justify-center min-h-[4px]">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${percentageHeight}%` }}
                          transition={{ duration: 0.5, ease: 'easeOut' }}
                          className={`w-full rounded-t ${
                            isPredicted 
                              ? 'bg-gradient-to-t from-[#6366f1] to-[#818cf8] border-t border-[#a5b4fc]' 
                              : 'bg-zinc-700 hover:bg-zinc-600 transition-colors'
                          }`}
                        />
                      </div>

                      {/* Column label */}
                      <span className={`text-[10px] font-semibold mt-3 ${isPredicted ? 'text-[#6366f1] font-bold' : 'text-[#71717a]'}`}>
                        {days[idx].split(' ')[0]}
                        {isPredicted && <span className="block sm:inline text-[8px] font-normal text-[#6366f1]/80 sm:ml-0.5">(Pred)</span>}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* AI Growth Co-Pilot integration feedback box */}
          <div className="mt-6 p-4 bg-[#18181b]/50 border border-[#27272a] rounded-xl flex items-start gap-3.5 border-l-4 border-l-[#6366f1]">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#4f46e5] to-[#7c3aed] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block uppercase tracking-wide leading-none">Automated Demand Analyst Insights</span>
              <p className="text-xs text-[#a1a1aa] mt-1.5 leading-relaxed" dangerouslySetInnerHTML={{ __html: getAIInsight() }} />
            </div>
          </div>
        </div>

        {/* Active Production List Column */}
        <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#27272a] pb-3">
              <span className="text-[11px] font-bold text-[#71717a] uppercase tracking-wider">Live Production Queue</span>
              <button 
                onClick={() => onNavigateToTab('production')}
                className="text-xs font-semibold text-[#6366f1] hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                Planner <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-4 mt-5">
              {production.map((p, i) => {
                const badgeStyle = 
                  p.status === 'Done' ? 'bg-green-500/10 text-emerald-400 border border-green-500/20' : 
                  p.status === 'Setting' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 
                  p.status === 'Cooking' ? 'bg-amber-500/10 text-[#f97316] border border-amber-500/20' : 
                  'bg-zinc-700/20 text-zinc-400 border border-zinc-700/30';

                return (
                  <div key={p.id} className="flex items-center justify-between p-3 rounded-lg bg-[#18181b]/40 border border-[#27272a]/40 hover:border-[#27272a] transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-[#18181b] border border-[#27272a] flex items-center justify-center font-bold text-white text-xs">
                        {p.productName.substring(0, 2)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-[#fafafa] leading-tight">{p.productName}</div>
                        <div className="text-[11px] text-[#71717a] mt-0.5">
                          {p.status === 'Planned' ? `Target: ${p.plannedQty}${p.unit}` : `Logging Active • ${p.category.split(' ')[0]}`}
                        </div>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${badgeStyle}`}>
                      {p.status}
                    </span>
                  </div>
                );
              })}
              {production.length === 0 && (
                <div className="text-center py-10">
                  <Clock className="w-8 h-8 mx-auto text-[#3f3f46] mb-2" />
                  <p className="text-xs text-[#71717a]">No active production runs currently logged.</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#18181b] border border-[#27272a] rounded-lg p-3 mt-4 text-xs font-medium text-center text-[#a1a1aa]">
            Active Duty Shift: <strong className="text-white">Production Wing B</strong>
          </div>
        </div>
      </div>

      {/* Customer Bulk Supply Ledger Statement */}
      <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-6">
        <div className="flex items-center justify-between border-b border-[#27272a] pb-4 mb-4">
          <div>
            <span className="text-[11px] font-bold text-[#71717a] uppercase tracking-wider">Bulk Supply Order Dispatch Registry</span>
            <h3 className="text-base font-bold text-white">Active Accounts Statement for {tenantName}</h3>
          </div>
          <button 
            onClick={() => onNavigateToTab('ledger')}
            className="text-xs font-semibold text-[#6366f1] hover:underline flex items-center gap-1 cursor-pointer"
          >
            Manage Statements & Logs <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto select-text">
          <table className="w-full text-left font-sans text-sm border-collapse">
            <thead>
              <tr className="text-[#71717a] font-medium border-b border-[#27272a]/80 text-xs uppercase tracking-wider">
                <th className="pb-3 font-semibold">Bulk Customer</th>
                <th className="pb-3 font-semibold">Dispatched Goods</th>
                <th className="pb-3 font-semibold">Total Order Amount</th>
                <th className="pb-3 font-semibold">Outstanding Due</th>
                <th className="pb-3 font-semibold">Aging / Date</th>
                <th className="pb-3 font-semibold text-right">Settlement Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27272a]/60 text-white">
              {ledger.map((row) => {
                const tagColor = 
                  row.paymentStatus === 'Paid' ? 'bg-emerald-500/10 text-emerald-400' :
                  row.paymentStatus === 'Partial' ? 'bg-amber-500/10 text-[#f97316]' :
                  'bg-red-500/10 text-red-400';

                return (
                  <tr key={row.id} className="hover:bg-[#18181b]/20 transition-all font-medium">
                    <td className="py-3.5 font-bold text-[#fafafa] flex flex-col">
                      <span>{row.customerName}</span>
                      <span className="text-[11px] font-normal text-[#71717a] mt-0.5">Bulk Purchaser ID: #{row.customerId}</span>
                    </td>
                    <td className="py-3.5 text-[#e4e4e7]">
                      {row.itemName} <span className="text-xs text-[#71717a]">({row.quantity} {row.unit})</span>
                    </td>
                    <td className="py-3.5 font-bold">₹{row.amount.toLocaleString('en-IN')}</td>
                    <td className="py-3.5">
                      <span className={row.outstandingAmount > 0 ? 'text-red-400 font-bold' : 'text-emerald-500'}>
                        ₹{row.outstandingAmount.toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td className="py-3.5 text-[#a1a1aa] text-xs">{row.date}</td>
                    <td className="py-3.5 text-right">
                      <span className={`px-2 py-1 rounded text-xs font-bold leading-none inline-block ${tagColor}`}>
                        {row.paymentStatus}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {ledger.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-xs text-[#71717a]">
                    No recent supply entries or ledger records are logged.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
