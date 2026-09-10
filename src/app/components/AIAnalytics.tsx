import React, { useState } from 'react';
import { Icons } from './Icons';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';

export function AIAnalytics() {
  const [timeRange, setTimeRange] = useState('30d');

  // Mock Data
  const usageData = [
    { name: 'Mon', minutes: 120, accuracy: 96 },
    { name: 'Tue', minutes: 180, accuracy: 97 },
    { name: 'Wed', minutes: 150, accuracy: 98 },
    { name: 'Thu', minutes: 240, accuracy: 95 },
    { name: 'Fri', minutes: 200, accuracy: 98 },
    { name: 'Sat', minutes: 60, accuracy: 99 },
    { name: 'Sun', minutes: 30, accuracy: 99 },
  ];

  const featureDistribution = [
    { name: 'Summaries', value: 45, color: '#3B82F6' },
    { name: 'Action Items', value: 25, color: '#10B981' },
    { name: 'Sentiment', value: 20, color: '#F59E0B' },
    { name: 'Translation', value: 10, color: '#8B5CF6' },
  ];

  const insights = [
    {
      id: 1,
      type: 'positive',
      title: 'High Accuracy Detected',
      description: 'Summary accuracy has improved by 2.5% this week due to vocabulary customization.',
      icon: <Icons.TrendingUp size={20} className="text-emerald-500" />,
      bg: 'bg-emerald-50',
      border: 'border-emerald-100'
    },
    {
      id: 2,
      type: 'neutral',
      title: 'Usage Peak',
      description: 'Thursday afternoons show the highest AI processing load. Consider scheduling large batch jobs off-peak.',
      icon: <Icons.Activity size={20} className="text-blue-500" />,
      bg: 'bg-blue-50',
      border: 'border-blue-100'
    },
    {
      id: 3,
      type: 'warning',
      title: 'Latency Spike',
      description: 'Average latency increased by 200ms during peak hours yesterday.',
      icon: <Icons.Clock size={20} className="text-amber-500" />,
      bg: 'bg-amber-50',
      border: 'border-amber-100'
    }
  ];

  const StatCard = ({ title, value, change, icon, trend }: any) => (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
      <div className="absolute right-0 top-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
        {React.cloneElement(icon, { size: 64 })}
      </div>
      <div className="flex items-center gap-4 mb-2">
        <div className={`p-3 rounded-xl ${trend === 'up' ? 'bg-emerald-50 text-emerald-600' : trend === 'down' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
          {icon}
        </div>
        <div>
          <p className="text-slate-500 text-sm font-medium">{title}</p>
          <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
        </div>
      </div>
      <div className="flex items-center gap-2 mt-2">
         <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
             trend === 'up' ? 'bg-emerald-100 text-emerald-700' : 
             trend === 'down' ? 'bg-red-100 text-red-700' : 
             'bg-slate-100 text-slate-700'
         }`}>
             {change}
         </span>
         <span className="text-xs text-slate-400">vs last period</span>
      </div>
    </div>
  );

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8 pb-24 space-y-8">
       {/* Header */}
       <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">AI Analytics</h2>
          <p className="text-slate-500">Monitor usage, performance, and insights across your organization.</p>
        </div>
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
            {['7d', '30d', '90d'].map((range) => (
                <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        timeRange === range 
                        ? 'bg-blue-50 text-blue-600 shadow-sm ring-1 ring-blue-100' 
                        : 'text-slate-500 hover:bg-slate-50'
                    }`}
                >
                    {range.toUpperCase()}
                </button>
            ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard 
            title="Total Processing Time" 
            value="1,248 min" 
            change="+12.5%" 
            trend="up"
            icon={<Icons.Clock size={24} />} 
        />
        <StatCard 
            title="Avg. Summary Accuracy" 
            value="98.2%" 
            change="+0.8%" 
            trend="up"
            icon={<Icons.CheckCircle2 size={24} />} 
        />
        <StatCard 
            title="Average Latency" 
            value="1.4s" 
            change="-5.2%" 
            trend="up" // Improvement (lower is better) but marking as green
            icon={<Icons.Zap size={24} />} 
        />
         <StatCard 
            title="Active AI Features" 
            value="8/10" 
            change="Stable" 
            trend="neutral"
            icon={<Icons.Bot size={24} />} 
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Usage Chart */}
        <div className="xl:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Icons.BarChart2 size={20} className="text-blue-500" />
                    AI Usage Trend
                </h3>
            </div>
            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={usageData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1}/>
                                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: '#64748B', fontSize: 12 }} 
                            dy={10}
                        />
                        <YAxis 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: '#64748B', fontSize: 12 }} 
                        />
                        <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            cursor={{ stroke: '#94A3B8', strokeWidth: 1, strokeDasharray: '4 4' }}
                        />
                        <Area 
                            type="monotone" 
                            dataKey="minutes" 
                            stroke="#3B82F6" 
                            strokeWidth={3}
                            fillOpacity={1} 
                            fill="url(#colorMinutes)" 
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Feature Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Icons.PieChart size={20} className="text-purple-500" />
                    Feature Usage
                </h3>
            </div>
            <div className="h-[200px] w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={featureDistribution}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {featureDistribution.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                            ))}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    </PieChart>
                </ResponsiveContainer>
                {/* Center Text */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                    <span className="text-2xl font-bold text-slate-800">100%</span>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total</p>
                </div>
            </div>
            <div className="mt-6 space-y-3">
                {featureDistribution.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                            <span className="text-slate-600 font-medium">{item.name}</span>
                        </div>
                        <span className="font-bold text-slate-800">{item.value}%</span>
                    </div>
                ))}
            </div>
        </div>

      </div>

      {/* Insights Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Icons.Sparkles size={20} className="text-amber-500" />
            AI Insights & Recommendations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {insights.map((insight) => (
                <div key={insight.id} className={`p-4 rounded-xl border ${insight.bg} ${insight.border} flex items-start gap-4 transition-all hover:scale-[1.02]`}>
                    <div className="mt-1 bg-white p-2 rounded-lg shadow-sm">
                        {insight.type === 'positive' && <Icons.TrendingUp size={20} className="text-emerald-500" />}
                        {insight.type === 'neutral' && <Icons.Activity size={20} className="text-blue-500" />}
                        {insight.type === 'warning' && <Icons.Clock size={20} className="text-amber-500" />}
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-800 mb-1">{insight.title}</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">{insight.description}</p>
                    </div>
                </div>
            ))}
        </div>
      </div>

    </div>
  );
}
