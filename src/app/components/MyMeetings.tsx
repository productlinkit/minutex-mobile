import React, { useRef, useState } from 'react';
import { format } from 'date-fns';
import { Icons } from './Icons';
import { meetings } from '../data/mockData';
import { MeetingCard } from './MeetingCard';
import { EmptyMeetings } from './MeetingListStates';
import { isSimulated } from './OfflineBanner';

interface MyMeetingsProps {
  onSelectMeeting: (meetingId: string) => void;
  /** Prefilled search, e.g. from the Home search box */
  initialQuery?: string;
  /** Starts a recording from the empty state; the button is hidden when absent */
  onRecordFirstMeeting?: () => void;
}

type Filter = 'all' | 'recorded' | 'shared';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'recorded', label: 'Recorded' },
  { id: 'shared', label: 'Shared with me' },
];

// The signed-in user in the mock data; their meetings count as "Recorded"
const CURRENT_USER = 'Alex Morgan';
const ITEMS_PER_PAGE = 10;

const inputClass =
  'w-full px-3 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-100/50';

export function MyMeetings({ onSelectMeeting, initialQuery = '', onRecordFirstMeeting }: MyMeetingsProps) {
  // ?simulate=new-account previews a brand-new account with no meetings
  const [allMeetings] = useState(() => (isSimulated('new-account') ? [] : meetings));
  const isNewAccount = allMeetings.length === 0;
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [filter, setFilter] = useState<Filter>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isDatePanelOpen, setIsDatePanelOpen] = useState(false);
  // yyyy-MM-dd strings from the date inputs, empty when unset
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const listTopRef = useRef<HTMLDivElement>(null);

  const hasDateFilter = Boolean(fromDate || toDate);

  const filteredMeetings = allMeetings.filter((meeting) => {
    if (!meeting.title.toLowerCase().includes(searchQuery.trim().toLowerCase())) return false;
    if (filter === 'recorded' && meeting.owner !== CURRENT_USER) return false;
    if (filter === 'shared' && meeting.owner === CURRENT_USER) return false;
    const day = format(meeting.date, 'yyyy-MM-dd');
    if (fromDate && day < fromDate) return false;
    if (toDate && day > toDate) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredMeetings.length / ITEMS_PER_PAGE));
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentMeetings = filteredMeetings.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Any filter change starts again from page 1
  const resetPage = () => setCurrentPage(1);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    listTopRef.current?.scrollIntoView({ block: 'start' });
  };

  const hasQuery = searchQuery.trim().length > 0;

  const clearSearch = () => {
    setSearchQuery('');
    resetPage();
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setFilter('all');
    setFromDate('');
    setToDate('');
    resetPage();
  };

  const clearDates = () => {
    setFromDate('');
    setToDate('');
    resetPage();
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 pt-2 pb-6">
      <div ref={listTopRef} className="mb-4 scroll-mt-4">
        <h2 className="text-2xl font-bold text-slate-800">My Meetings</h2>
        {!isNewAccount && (
          <p className="text-sm text-slate-500 mt-0.5" aria-live="polite">
            {filteredMeetings.length} meeting{filteredMeetings.length === 1 ? '' : 's'}
            {hasDateFilter && ' in the selected dates'}
          </p>
        )}
      </div>

      {isNewAccount ? (
        <EmptyMeetings onRecord={onRecordFirstMeeting} />
      ) : (
      <>

      {/* Search + date filter toggle */}
      <div className="flex items-center gap-2 mb-3">
        <div className="relative flex-1 min-w-0">
          <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
          <input
            type="search"
            aria-label="Search meetings"
            placeholder="Search meetings..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); resetPage(); }}
            className="w-full pl-10 pr-4 py-3 bg-white border border-transparent shadow-[0_2px_10px_rgb(0,0,0,0.02)] rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100/50 focus:border-blue-300 transition-all font-medium text-slate-800 text-sm"
          />
        </div>
        <button
          onClick={() => setIsDatePanelOpen((open) => !open)}
          aria-label="Filter by date"
          aria-expanded={isDatePanelOpen}
          className={`relative shrink-0 w-12 h-12 flex items-center justify-center rounded-xl border transition-colors ${
            isDatePanelOpen || hasDateFilter
              ? 'bg-blue-50 border-blue-200 text-[#0061FF]'
              : 'bg-white border-transparent shadow-[0_2px_10px_rgb(0,0,0,0.02)] text-slate-500 hover:text-slate-700'
          }`}
        >
          <Icons.Calendar size={18} />
          {hasDateFilter && (
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#0061FF]" />
          )}
        </button>
      </div>

      {isDatePanelOpen && (
        <div className="mb-3 rounded-2xl bg-white shadow-[0_2px_10px_rgb(0,0,0,0.02)] p-3 animate-in fade-in slide-in-from-top-1 duration-150">
          <div className="grid grid-cols-2 gap-2">
            <label className="block min-w-0">
              <span className="block text-xs font-bold text-slate-500 mb-1">From</span>
              <input
                type="date"
                value={fromDate}
                max={toDate || undefined}
                onChange={(e) => { setFromDate(e.target.value); resetPage(); }}
                className={inputClass}
              />
            </label>
            <label className="block min-w-0">
              <span className="block text-xs font-bold text-slate-500 mb-1">To</span>
              <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(e) => { setToDate(e.target.value); resetPage(); }}
                className={inputClass}
              />
            </label>
          </div>
          {hasDateFilter && (
            <button onClick={clearDates} className="mt-1 min-h-[44px] px-1 text-sm font-bold text-[#0061FF]">
              Clear dates
            </button>
          )}
        </div>
      )}

      {/* Segmented filter */}
      <div role="tablist" className="grid grid-cols-3 gap-1 p-1 mb-4 bg-white/60 backdrop-blur-sm border border-slate-200/60 rounded-xl">
        {FILTERS.map(({ id, label }) => (
          <button
            key={id}
            role="tab"
            aria-selected={filter === id}
            onClick={() => { setFilter(id); resetPage(); }}
            className={`min-h-[40px] py-2 rounded-lg text-[13px] font-bold whitespace-nowrap transition-all ${
              filter === id ? 'bg-white text-[#0061FF] shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {currentMeetings.length > 0 ? (
          currentMeetings.map((meeting) => (
            <MeetingCard key={meeting.id} meeting={meeting} onClick={() => onSelectMeeting(meeting.id)} />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 text-slate-400" aria-hidden="true">
              <Icons.Search size={28} />
            </div>
            <h3 className="text-base font-bold text-slate-800 mb-1">
              {hasQuery ? <>No results for “{searchQuery.trim()}”</> : 'No meetings match these filters'}
            </h3>
            <p className="text-sm text-slate-500">
              {hasQuery
                ? 'Check the spelling or try a different word.'
                : 'Try another tab or widen the dates.'}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {hasQuery && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="min-h-[44px] px-5 rounded-xl bg-[#0061FF] text-white text-sm font-bold hover:bg-blue-700 transition-colors"
                >
                  Clear search
                </button>
              )}
              {(filter !== 'all' || hasDateFilter) && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="min-h-[44px] px-5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-bold hover:border-blue-200 hover:text-[#0061FF] transition-colors"
                >
                  {hasQuery ? 'Clear all filters' : 'Clear filters'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 mt-5">
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex items-center gap-1 min-h-[44px] px-3 py-2.5 rounded-xl bg-white shadow-[0_2px_10px_rgb(0,0,0,0.02)] text-sm font-bold text-slate-600 disabled:opacity-40"
          >
            <Icons.ChevronLeft size={16} />
            Prev
          </button>
          <span className="text-sm font-medium text-slate-500">
            Page <span className="font-bold text-slate-800">{currentPage}</span> of {totalPages}
          </span>
          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="flex items-center gap-1 min-h-[44px] px-3 py-2.5 rounded-xl bg-white shadow-[0_2px_10px_rgb(0,0,0,0.02)] text-sm font-bold text-slate-600 disabled:opacity-40"
          >
            Next
            <Icons.ChevronRight size={16} />
          </button>
        </div>
      )}
      </>
      )}
    </div>
  );
}
