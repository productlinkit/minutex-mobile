import React, { useState, useMemo } from 'react';
import { Icons } from './Icons';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { format, subDays, isWithinInterval, startOfDay, endOfDay, parseISO } from 'date-fns';

// --- Types ---
interface Transaction {
  id: string;
  date: string;
  company: string;
  plan: 'Free' | 'Pro' | 'Business' | 'Enterprise';
  amount: number;
  status: 'Paid' | 'Processing' | 'Failed';
}

// --- Mock Data Generator ---
const generateMockTransactions = (count: number): Transaction[] => {
  const companies = ['Acme Corp', 'TechStart Inc', 'Global Solutions', 'DesignStudio', 'Freelancers Union', 'Innovate LLC', 'WebFlow Systems', 'MetaLayer', 'CyberDyne', 'Stark Ind'];
  const plans: Transaction['plan'][] = ['Pro', 'Business', 'Enterprise'];
  const statuses: Transaction['status'][] = ['Paid', 'Paid', 'Paid', 'Processing', 'Failed']; // Weighted towards Paid
  const planAmounts = { Pro: 49, Business: 299, Enterprise: 2499 };

  return Array.from({ length: count }).map((_, i) => {
    const plan = plans[Math.floor(Math.random() * plans.length)];
    const date = subDays(new Date(), Math.floor(Math.random() * 90)); // Last 90 days
    return {
      id: `INV-${1000 + i}`,
      date: format(date, 'yyyy-MM-dd'),
      company: companies[Math.floor(Math.random() * companies.length)],
      plan,
      amount: planAmounts[plan],
      status: statuses[Math.floor(Math.random() * statuses.length)]
    };
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

const ALL_TRANSACTIONS = generateMockTransactions(100);

export function Reports() {
  const [dateRange, setDateRange] = useState('30d');
  const [filterType, setFilterType] = useState('all');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);

  // --- Filter Logic ---
  const filteredData = useMemo(() => {
    const now = new Date();
    let startDate: Date;

    switch (dateRange) {
      case '7d': startDate = subDays(now, 7); break;
      case '30d': startDate = subDays(now, 30); break;
      case '90d': startDate = subDays(now, 90); break;
      case 'YTD': startDate = new Date(now.getFullYear(), 0, 1); break;
      default: startDate = subDays(now, 30);
    }

    return ALL_TRANSACTIONS.filter(tx => {
      const txDate = parseISO(tx.date);
      const isWithinDate = isWithinInterval(txDate, { start: startOfDay(startDate), end: endOfDay(now) });
      const isWithinType = filterType === 'all' || tx.plan.toLowerCase() === filterType.toLowerCase();
      return isWithinDate && isWithinType;
    });
  }, [dateRange, filterType]);

  // --- Analytics Derivation ---
  const stats = useMemo(() => {
    const totalRevenue = filteredData.reduce((sum, tx) => tx.status === 'Paid' ? sum + tx.amount : sum, 0);
    const paidCount = filteredData.filter(tx => tx.status === 'Paid').length;
    const avgRevenue = paidCount > 0 ? totalRevenue / paidCount : 0;
    const failedCount = filteredData.filter(tx => tx.status === 'Failed').length;
    const churnRate = ((failedCount / (filteredData.length || 1)) * 100).toFixed(1);

    return {
      totalRevenue: `$${totalRevenue.toLocaleString()}`,
      mrr: `$${(totalRevenue / (dateRange === '7d' ? 0.25 : dateRange === '30d' ? 1 : dateRange === '90d' ? 3 : 12)).toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      arpu: `$${avgRevenue.toFixed(2)}`,
      churn: `${churnRate}%`
    };
  }, [filteredData, dateRange]);

  // --- Chart Data Preparation ---
  const chartData = useMemo(() => {
    const dailyMap: Record<string, { date: string, pro: number, business: number, enterprise: number, total: number }> = {};
    
    // Initialize last X days
    const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
    for (let i = days; i >= 0; i--) {
      const d = format(subDays(new Date(), i), 'MMM d');
      dailyMap[d] = { date: d, pro: 0, business: 0, enterprise: 0, total: 0 };
    }

    filteredData.forEach(tx => {
      if (tx.status !== 'Paid') return;
      const d = format(parseISO(tx.date), 'MMM d');
      if (dailyMap[d]) {
        if (tx.plan === 'Pro') dailyMap[d].pro += tx.amount;
        if (tx.plan === 'Business') dailyMap[d].business += tx.amount;
        if (tx.plan === 'Enterprise') dailyMap[d].enterprise += tx.amount;
        dailyMap[d].total += tx.amount;
      }
    });

    return Object.values(dailyMap);
  }, [filteredData, dateRange]);

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8">
      {/* Header Section */}
      <div className="mb-8 flex flex-col xl:flex-row xl:items-end justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Financial Reports</h2>
          <p className="text-slate-500">Monitor subscription revenue and financial performance across all tiers.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          {/* Custom Date Range Pill */}
          <div className="flex items-center gap-1 bg-white/60 backdrop-blur-xl border border-white/40 p-1.5 rounded-xl shadow-sm">
            {['7d', '30d', '90d', 'YTD'].map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all duration-300 ${
                  dateRange === range 
                  ? 'bg-blue-50 text-[#0061FF] shadow-sm' 
                  : 'text-slate-500 hover:bg-white/50 hover:text-slate-800'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          {/* Filter Dropdown */}
          <div className="relative">
            <button 
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              className={`flex items-center gap-2 px-4 py-2.5 bg-white/60 backdrop-blur-xl border border-white/40 rounded-xl text-sm font-bold text-slate-700 hover:bg-white transition-all shadow-sm ${showFilterDropdown ? 'ring-2 ring-blue-100' : ''}`}
            >
              <Icons.Filter size={16} className="text-[#0061FF]" />
              <span className="capitalize">{filterType === 'all' ? 'All Plans' : `${filterType} Plan`}</span>
              <Icons.ChevronDown size={14} className={`transition-transform duration-300 ${showFilterDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showFilterDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white backdrop-blur-xl border border-white/40 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] p-2 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                {['all', 'pro', 'business', 'enterprise'].map((type) => (
                  <button
                    key={type}
                    onClick={() => {
                      setFilterType(type);
                      setShowFilterDropdown(false);
                    }}
                    className={`w-full text-left px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
                      filterType === type 
                      ? 'bg-blue-50 text-[#0061FF]' 
                      : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {type === 'all' ? 'All Subscription Plans' : `${type.charAt(0).toUpperCase() + type.slice(1)} Plan`}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button className="flex items-center gap-2 px-4 py-2.5 bg-[#0061FF] text-white rounded-xl text-sm font-bold hover:bg-blue-600 transition-all shadow-lg shadow-[#0061FF]/15 hover:-translate-y-0.5">
            <Icons.Download size={16} />
            <span className="hidden md:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-10 animate-in slide-in-from-top-4 duration-500">
        <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-gradient-to-br from-blue-100 to-white rounded-xl text-blue-600 shadow-sm">
              <Icons.DollarSign size={20} />
            </div>
            <span className="text-slate-600 font-bold text-sm uppercase tracking-wide">Total Revenue</span>
          </div>
          <p className="text-4xl font-bold text-slate-800 tracking-tight">{stats.totalRevenue}</p>
          <p className="text-sm text-emerald-600 font-medium mt-2 flex items-center gap-1">
            <Icons.TrendingUp size={14} />
            +14.2%
          </p>
        </div>

        <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-gradient-to-br from-indigo-100 to-white rounded-xl text-indigo-600 shadow-sm">
              <Icons.BarChart2 size={20} />
            </div>
            <span className="text-slate-600 font-bold text-sm uppercase tracking-wide">Monthly Revenue</span>
          </div>
          <p className="text-4xl font-bold text-slate-800 tracking-tight">{stats.mrr}</p>
          <p className="text-sm text-emerald-600 font-medium mt-2 flex items-center gap-1">
            <Icons.TrendingUp size={14} />
            +8.5%
          </p>
        </div>

        <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-gradient-to-br from-emerald-100 to-white rounded-xl text-emerald-600 shadow-sm">
              <Icons.Users size={20} />
            </div>
            <span className="text-slate-600 font-bold text-sm uppercase tracking-wide">Revenue Per User</span>
          </div>
          <p className="text-4xl font-bold text-slate-800 tracking-tight">{stats.arpu}</p>
          <p className="text-sm text-emerald-600 font-medium mt-2 flex items-center gap-1">
            <Icons.TrendingUp size={14} />
            +2.4%
          </p>
        </div>

        <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-gradient-to-br from-rose-100 to-white rounded-xl text-rose-600 shadow-sm">
              <Icons.Activity size={20} />
            </div>
            <span className="text-slate-600 font-bold text-sm uppercase tracking-wide">Churn Rate</span>
          </div>
          <p className="text-4xl font-bold text-slate-800 tracking-tight">{stats.churn}</p>
          <p className="text-sm text-rose-600 font-medium mt-2 flex items-center gap-1">
            <Icons.TrendingDown size={14} />
            -0.2%
          </p>
        </div>
      </div>

      {/* Main Chart Section */}
      <div className="mb-10 bg-white/60 backdrop-blur-xl p-6 rounded-3xl border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow animate-in slide-in-from-top-4 duration-700 delay-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              Revenue Trends
            </h3>
            <p className="text-sm text-slate-500 font-medium">Daily revenue breakdown by subscription tier</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {[
              { label: 'Pro', color: '#3B82F6' },
              { label: 'Business', color: '#8B5CF6' },
              { label: 'Enterprise', color: '#F59E0B' }
            ].map(tier => (
              <div key={tier.label} className="flex items-center gap-2 px-3 py-1 bg-white/50 rounded-lg border border-white/40">
                <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: tier.color }} />
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wide">{tier.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gradPro" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="gradBus" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="gradEnt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" strokeOpacity={0.5} />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748B', fontSize: 11, fontWeight: 600 }} 
                dy={15}
                interval={Math.floor(chartData.length / 7)}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748B', fontSize: 11, fontWeight: 600 }}
                tickFormatter={(val) => `$${val > 999 ? (val/1000).toFixed(0) + 'k' : val}`}
              />
              <Tooltip 
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white/90 backdrop-blur-xl p-4 border border-white/20 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] min-w-[160px]">
                        <p className="text-xs font-bold text-slate-800 mb-2 uppercase tracking-wide">{label}</p>
                        <div className="space-y-1.5">
                          {payload.map((entry: any) => (
                            <div key={entry.name} className="flex items-center justify-between gap-4">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                                <span className="text-[10px] font-bold text-slate-500 uppercase">{entry.name}</span>
                              </div>
                              <span className="text-xs font-bold text-slate-800">${entry.value.toLocaleString()}</span>
                            </div>
                          ))}
                          <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-800 uppercase">Total</span>
                            <span className="text-sm font-bold text-[#0061FF]">
                              ${payload.reduce((acc: number, cur: any) => acc + cur.value, 0).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area type="monotone" dataKey="enterprise" name="Enterprise" stackId="1" stroke="#F59E0B" strokeWidth={3} fill="url(#gradEnt)" />
              <Area type="monotone" dataKey="business" name="Business" stackId="1" stroke="#8B5CF6" strokeWidth={3} fill="url(#gradBus)" />
              <Area type="monotone" dataKey="pro" name="Pro" stackId="1" stroke="#3B82F6" strokeWidth={3} fill="url(#gradPro)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transactions Table Section */}
      <div className="bg-white/60 backdrop-blur-xl rounded-3xl border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow overflow-hidden animate-in slide-in-from-top-4 duration-700 delay-200">
        <div className="p-6 border-b border-white/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-slate-800">Transaction History</h3>
            <p className="text-sm text-slate-500 font-medium">Detailed log of recent subscription payments</p>
          </div>
          <div className="relative">
             <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
             <input 
               type="text" 
               placeholder="Search invoices..."
               className="pl-10 pr-4 py-2 bg-white/50 border border-white/40 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-100 w-full md:w-64 placeholder:text-slate-400 text-slate-600"
             />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Invoice</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Organization</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Plan</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredData.slice(0, 10).map((tx) => (
                <tr 
                  key={tx.id}
                  className="hover:bg-white/40 transition-colors"
                >
                  <td className="px-6 py-4">
                    <span className="text-xs font-bold text-slate-400 font-mono tracking-tight">{tx.id}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-100 to-white border border-slate-100 flex items-center justify-center text-slate-500 shadow-sm">
                        <Icons.Briefcase size={14} />
                      </div>
                      <span className="text-sm font-bold text-slate-700">{tx.company}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-500">{format(parseISO(tx.date), 'MMM dd, yyyy')}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                      tx.plan === 'Enterprise' ? 'bg-amber-50 text-amber-700 border-amber-100' : 
                      tx.plan === 'Business' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                      'bg-blue-50 text-blue-700 border-blue-100'
                    }`}>
                      {tx.plan}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-800">${tx.amount.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        tx.status === 'Paid' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                        tx.status === 'Processing' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                        'bg-rose-50 text-rose-600 border-rose-100'
                      }`}>
                        {tx.status === 'Paid' && <Icons.CheckCircle2 size={12} />}
                        {tx.status === 'Processing' && <Icons.Clock size={12} />}
                        {tx.status === 'Failed' && <Icons.X size={12} />}
                        {tx.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-slate-400 hover:text-[#0061FF] hover:bg-blue-50 rounded-lg transition-all">
                      <Icons.Download size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredData.length > 10 && (
          <div className="p-4 bg-slate-50/50 flex justify-center border-t border-slate-100">
            <button className="text-xs font-bold text-[#0061FF] hover:text-blue-700 flex items-center gap-2 group transition-colors px-4 py-2 hover:bg-blue-50 rounded-lg">
              View All Transactions
              <Icons.ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
