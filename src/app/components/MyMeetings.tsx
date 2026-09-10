import React, { useState } from 'react';
import { Icons } from './Icons';
import { meetings } from '../data/mockData';
import { MeetingCard } from './MeetingCard';

interface MyMeetingsProps {
  onSelectMeeting: (meetingId: string) => void;
}

export function MyMeetings({ onSelectMeeting }: MyMeetingsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'recorded' | 'shared'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredMeetings = meetings.filter(meeting => {
    const matchesSearch = meeting.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const totalPages = Math.ceil(filteredMeetings.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentMeetings = filteredMeetings.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to top of list if needed, or just let it stay
  };

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">My Meetings</h2>
          <p className="text-slate-500">Manage and organize your meeting transcripts.</p>
        </div>
        <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
                <div className="relative group">
                    <Icons.Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none group-focus-within:text-[#0061FF] transition-colors" size={16} />
                    <input 
                        type="date" 
                        className="pl-9 pr-3 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-bold text-sm transition-all shadow-sm focus:outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-100/50 cursor-pointer"
                    />
                </div>
                <span className="text-slate-300 font-bold">-</span>
                <div className="relative group">
                    <Icons.Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none group-focus-within:text-[#0061FF] transition-colors" size={16} />
                    <input 
                        type="date" 
                        className="pl-9 pr-3 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-bold text-sm transition-all shadow-sm focus:outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-100/50 cursor-pointer"
                    />
                </div>
            </div>
        </div>
      </div>

      <div className="mb-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-1 bg-white/60 backdrop-blur-sm border border-slate-200/60 rounded-xl w-fit">
            <button 
                onClick={() => { setFilter('all'); setCurrentPage(1); }}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                    filter === 'all' 
                    ? 'bg-white text-[#0061FF] shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                }`}
            >
                All Meetings
            </button>
            <button 
                onClick={() => { setFilter('recorded'); setCurrentPage(1); }}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                    filter === 'recorded' 
                    ? 'bg-white text-[#0061FF] shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                }`}
            >
                Recorded
            </button>
            <button 
                onClick={() => { setFilter('shared'); setCurrentPage(1); }}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                    filter === 'shared' 
                    ? 'bg-white text-[#0061FF] shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                }`}
            >
                Shared with me
            </button>
        </div>

        <div className="relative w-64">
            <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
                type="text" 
                placeholder="Search meetings..." 
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100/50 focus:border-blue-300 transition-all font-medium text-slate-800 text-sm"
            />
        </div>
      </div>

      <div className="space-y-4 mb-8">
        {currentMeetings.length > 0 ? (
            currentMeetings.map((meeting) => (
                <MeetingCard
                  key={meeting.id}
                  meeting={meeting}
                  onClick={() => onSelectMeeting(meeting.id)}
                />
              ))
        ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-300">
                    <Icons.Search size={40} />
                </div>
                <h3 className="text-lg font-bold text-slate-700 mb-1">No meetings found</h3>
                <p className="text-slate-500">Try adjusting your search or filters</p>
            </div>
        )}
      </div>

      {/* Pagination */}
      {filteredMeetings.length > itemsPerPage && (
        <div className="flex items-center justify-between pt-4 border-t border-slate-200/50">
          <p className="text-sm text-slate-500 font-medium">
            Showing <span className="text-slate-800 font-bold">{startIndex + 1}</span> to <span className="text-slate-800 font-bold">{Math.min(endIndex, filteredMeetings.length)}</span> of <span className="text-slate-800 font-bold">{filteredMeetings.length}</span> results
          </p>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className={`p-2 rounded-xl transition-all ${
                currentPage === 1 
                  ? 'text-slate-300 cursor-not-allowed' 
                  : 'text-slate-600 hover:bg-white hover:shadow-sm hover:text-[#0061FF]'
              }`}
            >
              <Icons.ChevronLeft size={20} />
            </button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`w-9 h-9 rounded-xl text-sm font-bold transition-all ${
                    currentPage === page
                      ? 'bg-[#0061FF] text-white shadow-lg shadow-blue-200'
                      : 'text-slate-600 hover:bg-white hover:text-[#0061FF]'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>

            <button 
              onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className={`p-2 rounded-xl transition-all ${
                currentPage === totalPages 
                  ? 'text-slate-300 cursor-not-allowed' 
                  : 'text-slate-600 hover:bg-white hover:shadow-sm hover:text-[#0061FF]'
              }`}
            >
              <Icons.ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
