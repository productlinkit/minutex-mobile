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
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';

export function AnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState('30d');

  // Mock Data for Charts
  const subscriptionData = [
    { name: 'Free', value: 450, color: '#94A3B8' },
    { name: 'Pro', value: 320, color: '#3B82F6' },
    { name: 'Enterprise', value: 85, color: '#0F172A' },
  ];

  const activityData = [
    { name: 'Mon', meetings: 45, users: 120 },
    { name: 'Tue', meetings: 52, users: 135 },
    { name: 'Wed', meetings: 49, users: 128 },
    { name: 'Thu', meetings: 63, users: 155 },
    { name: 'Fri', meetings: 58, users: 142 },
    { name: 'Sat', meetings: 24, users: 60 },
    { name: 'Sun', meetings: 15, users: 45 },
  ];

  const topUsers = [
    { id: 1, name: 'Acme Corp', users: 12, meetings: 154, minutes: 4200, plan: 'Enterprise' },
    { id: 2, name: 'TechStart Inc', users: 8, meetings: 98, minutes: 2850, plan: 'Pro' },
    { id: 3, name: 'Global Sol', users: 25, meetings: 86, minutes: 2100, plan: 'Enterprise' },
    { id: 4, name: 'DesignStudio', users: 5, meetings: 45, minutes: 1250, plan: 'Pro' },
    { id: 5, name: 'Freelancers', users: 1, meetings: 32, minutes: 890, plan: 'Free' },
  ];

  const recentMeetings = [
    { id: 101, title: 'Q4 Strategy Review', host: 'Sarah J.', company: 'Acme Corp', duration: '58m', time: '10 mins ago' },
    { id: 102, title: 'Weekly Sync', host: 'Mike T.', company: 'TechStart', duration: '25m', time: '32 mins ago' },
    { id: 103, title: 'Client Onboarding', host: 'Jessica L.', company: 'Global Sol', duration: '45m', time: '1h ago' },
    { id: 104, title: 'Product Demo', host: 'David B.', company: 'Sales Team', duration: '30m', time: '1.5h ago' },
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
         <span className="text-xs text-slate-400">vs last month</span>
      </div>
    </div>
  );

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8 pb-24 space-y-8">
       {/* Header */}
       <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Platform Dashboard</h2>
          <p className="text-slate-500">Overview of platform performance, subscriptions, and usage.</p>
        </div>
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
            {['7d', '30d', '90d', '1y'].map((range) => (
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
            title="Total Meetings" 
            value="12,450" 
            change="+18.2%" 
            trend="up"
            icon={<Icons.Video size={24} />} 
        />
        <StatCard 
            title="Active Users" 
            value="854" 
            change="+5.4%" 
            trend="up"
            icon={<Icons.Users size={24} />} 
        />
        <StatCard 
            title="Hours Recorded" 
            value="4,280" 
            change="+12.1%" 
            trend="up"
            icon={<Icons.Clock size={24} />} 
        />
        <StatCard 
            title="Revenue (MRR)" 
            value="$42.5k" 
            change="+8.5%" 
            trend="up"
            icon={<Icons.CreditCard size={24} />} 
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Activity Chart */}
        <div className="xl:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Icons.Activity size={20} className="text-blue-500" />
                    Platform Activity
                </h3>
            </div>
            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={activityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorMeetings" x1="0" y1="0" x2="0" y2="1">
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
                            dataKey="meetings" 
                            stroke="#3B82F6" 
                            strokeWidth={3}
                            fillOpacity={1} 
                            fill="url(#colorMeetings)" 
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Subscription Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Icons.PieChart size={20} className="text-indigo-500" />
                    Active Subscriptions
                </h3>
            </div>
            <div className="h-[200px] w-full relative flex-1">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={subscriptionData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {subscriptionData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                            ))}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    </PieChart>
                </ResponsiveContainer>
                {/* Center Text */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                    <span className="text-2xl font-bold text-slate-800">855</span>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Subs</p>
                </div>
            </div>
            <div className="mt-6 space-y-3">
                {subscriptionData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                            <span className="text-slate-600 font-medium">{item.name} Plan</span>
                        </div>
                        <span className="font-bold text-slate-800">{item.value}</span>
                    </div>
                ))}
            </div>
        </div>

      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        
        {/* Top Companies / Users */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Icons.Trophy size={20} className="text-amber-500" />
                    Top Organizations by Usage
                </h3>
                <button className="text-xs font-bold text-blue-600 hover:text-blue-700">View All</button>
            </div>
            <div className="space-y-4">
                {topUsers.map((org, index) => (
                    <div key={org.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                        <div className="flex items-center gap-4">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                                index === 0 ? 'bg-amber-100 text-amber-700' : 
                                index === 1 ? 'bg-slate-200 text-slate-600' :
                                index === 2 ? 'bg-orange-100 text-orange-700' :
                                'bg-slate-100 text-slate-500'
                            }`}>
                                {index + 1}
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800 text-sm">{org.name}</h4>
                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                    <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase">{org.plan}</span>
                                    <span>• {org.users} users</span>
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="font-bold text-slate-800 text-sm">{org.minutes.toLocaleString()} min</p>
                            <p className="text-xs text-slate-400">{org.meetings} meetings</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* Recent Meetings */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Icons.Clock size={20} className="text-blue-500" />
                    Recent Live Meetings
                </h3>
                <button className="text-xs font-bold text-blue-600 hover:text-blue-700">View Log</button>
            </div>
            <div className="space-y-4">
                {recentMeetings.map((meeting) => (
                    <div key={meeting.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                                <Icons.Video size={20} />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800 text-sm">{meeting.title}</h4>
                                <p className="text-xs text-slate-500">Hosted by <span className="font-medium text-slate-700">{meeting.host}</span> • {meeting.company}</p>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                            <span className="text-xs font-bold bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full border border-emerald-100">
                                {meeting.duration}
                            </span>
                            <span className="text-[10px] text-slate-400">{meeting.time}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>

      </div>

    </div>
  );
}
