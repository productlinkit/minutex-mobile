import React, { useState } from 'react';
import { Icons } from './Icons';

type Priority = 'High' | 'Medium' | 'Low';

interface ActionItem {
  id: string;
  title: string;
  note?: string;
  source: string;
  priority: Priority;
  done: boolean;
}

const PRIORITY_STYLE: Record<Priority, string> = {
  High: 'text-red-600',
  Medium: 'text-amber-600',
  Low: 'text-emerald-600',
};

const INITIAL_ITEMS: ActionItem[] = [
  { id: '1', title: 'test 2', source: 'Recording 03/08/2026, 14:50', priority: 'High', done: false },
  { id: '2', title: 'tes', note: 'yeah', source: 'Recording 03/08/2026, 14:50', priority: 'Medium', done: false },
  { id: '3', title: 'Weekly Update', note: 'test', source: 'Product Meeting', priority: 'High', done: false },
];

type Filter = 'all' | 'open' | 'done';

export function MyActionItems() {
  const [items, setItems] = useState<ActionItem[]>(INITIAL_ITEMS);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');

  const toggle = (id: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
  };

  const filtered = items.filter((it) => {
    if (filter === 'open' && it.done) return false;
    if (filter === 'done' && !it.done) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return it.title.toLowerCase().includes(q) || (it.note?.toLowerCase().includes(q) ?? false);
    }
    return true;
  });

  const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'open', label: 'Open' },
    { id: 'done', label: 'Done' },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8">
      {/* Heading */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">My Action Items</h2>
        <p className="text-slate-500">Every action item assigned to you across all meetings.</p>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
        <div className="inline-flex items-center gap-1 p-1 bg-white/70 backdrop-blur-xl border border-white/50 rounded-xl shadow-sm w-fit">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                filter === f.id
                  ? 'bg-[#0061FF] text-white shadow-sm'
                  : 'text-slate-500 hover:text-[#0061FF]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative flex-1 max-w-md">
          <Icons.Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search action items..."
            className="w-full pl-11 pr-4 py-2.5 bg-white/70 backdrop-blur-xl border border-white/50 rounded-xl text-sm font-medium text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-200 shadow-sm transition-all"
          />
        </div>
      </div>

      <p className="text-sm text-slate-400 font-medium mb-4">
        {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
      </p>

      {/* List */}
      <div className="space-y-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-transparent shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.05)] hover:border-blue-100 transition-all"
          >
            <button
              onClick={() => toggle(item.id)}
              className={`shrink-0 mt-0.5 w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all ${
                item.done
                  ? 'bg-[#0061FF] border-[#0061FF] text-white'
                  : 'border-slate-300 hover:border-[#0061FF] bg-white'
              }`}
              aria-label={item.done ? 'Mark as open' : 'Mark as done'}
            >
              {item.done && <Icons.Check size={14} />}
            </button>

            <div className="min-w-0 flex-1">
              <h4 className={`font-bold text-slate-900 ${item.done ? 'line-through text-slate-400' : ''}`}>
                {item.title}
              </h4>
              {item.note && (
                <p className={`text-sm mt-0.5 ${item.done ? 'text-slate-300 line-through' : 'text-slate-500'}`}>
                  {item.note}
                </p>
              )}
              <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mt-2">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-[#0061FF]">
                  <Icons.Link size={13} />
                  {item.source}
                </span>
                <span className={`text-xs font-bold ${PRIORITY_STYLE[item.priority]}`}>
                  {item.priority}
                </span>
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-16 text-slate-400">
            <Icons.CheckCircle2 size={40} className="mx-auto mb-3 text-slate-300" />
            <p className="font-medium">No action items found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
