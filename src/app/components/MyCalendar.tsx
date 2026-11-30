import React, { useState } from 'react';
import { Icons } from './Icons';
import { toast } from 'sonner';
import { AddEventModal } from './AddEventModal';

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type: 'google' | 'zoho' | 'outlook' | 'internal';
  color: string;
  location?: string;
  description?: string;
}

const SAMPLE_EVENTS: CalendarEvent[] = [
  {
    id: '1',
    title: 'Product Review',
    start: new Date(new Date().setDate(new Date().getDate() - 2)), // 2 days ago
    end: new Date(new Date().setDate(new Date().getDate() - 2)),
    type: 'google',
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    location: 'Google Meet'
  },
  {
    id: '2',
    title: 'Team Sync',
    start: new Date(), // Today
    end: new Date(),
    type: 'zoho',
    color: 'bg-red-100 text-red-700 border-red-200',
    location: 'Zoho Meeting'
  },
  {
    id: '3',
    title: 'Client Demo',
    start: new Date(new Date().setDate(new Date().getDate() + 2)), // 2 days from now
    end: new Date(new Date().setDate(new Date().getDate() + 2)),
    type: 'internal',
    color: 'bg-purple-100 text-purple-700 border-purple-200',
    location: 'Minutex'
  },
  {
    id: '4',
    title: 'Q1 Planning',
    start: new Date(new Date().setDate(new Date().getDate() + 5)),
    end: new Date(new Date().setDate(new Date().getDate() + 5)),
    type: 'google',
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    location: 'Conference Room A'
  },
  {
    id: '5',
    title: 'Design Review',
    start: new Date(new Date().setDate(new Date().getDate() + 8)),
    end: new Date(new Date().setDate(new Date().getDate() + 8)),
    type: 'outlook',
    color: 'bg-sky-100 text-sky-700 border-sky-200',
    location: 'Microsoft Teams'
  }
];

export function MyCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'month' | 'week' | 'day'>('month');
  const [events, setEvents] = useState<CalendarEvent[]>(SAMPLE_EVENTS);
  const [isAddEventModalOpen, setIsAddEventModalOpen] = useState(false);
  const [selectedDateForEvent, setSelectedDateForEvent] = useState<Date | undefined>(undefined);
  
  const [connectedCalendars, setConnectedCalendars] = useState({
    google: true,
    zoho: false,
    outlook: false
  });

  const daysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const firstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const handlePrev = () => {
    if (view === 'month') {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    } else if (view === 'week') {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() - 7));
    } else {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() - 1));
    }
  };

  const handleNext = () => {
    if (view === 'month') {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    } else if (view === 'week') {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 7));
    } else {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 1));
    }
  };

  const toggleCalendar = (type: 'google' | 'zoho' | 'outlook') => {
    const newState = !connectedCalendars[type];
    setConnectedCalendars(prev => ({ ...prev, [type]: newState }));
    
    if (newState) {
      toast.success(`Connected to ${type.charAt(0).toUpperCase() + type.slice(1)} Calendar`);
    } else {
      toast.info(`Disconnected from ${type.charAt(0).toUpperCase() + type.slice(1)} Calendar`);
    }
  };

  const handleAddEvent = (newEvent: CalendarEvent) => {
    setEvents([...events, newEvent]);
    setIsAddEventModalOpen(false);
  };

  const handleDayClick = (date: Date) => {
      setSelectedDateForEvent(date);
      setIsAddEventModalOpen(true);
  };

  const getFilteredEvents = (date: Date) => {
    return events.filter(event => {
        const eventDate = new Date(event.start);
        const matchesDate = eventDate.getDate() === date.getDate() && 
                          eventDate.getMonth() === date.getMonth() && 
                          eventDate.getFullYear() === date.getFullYear();
        
        // Check if calendar type is connected
        if (event.type === 'internal') return matchesDate;
        if (event.type === 'google' && !connectedCalendars.google) return false;
        if (event.type === 'zoho' && !connectedCalendars.zoho) return false;
        if (event.type === 'outlook' && !connectedCalendars.outlook) return false;
        
        return matchesDate;
      });
  };

  const renderMonthView = () => {
    const totalDays = daysInMonth(currentDate);
    const startDay = firstDayOfMonth(currentDate);
    const days = [];

    // Calculate total slots needed (start padding + days in month)
    const totalSlots = startDay + totalDays;
    
    // However, to make it consistent "samakan dengan baris yang lain", we should probably just fill the available space.
    // But since we want consistent row heights, let's fix it to 6 rows to cover all possible month configurations (max 31 days starting on Saturday = 37 slots -> 6 rows).
    // Actually, max is 31 days. Start day index 0-6. 
    // If start day is Saturday (6) and 31 days: 6 + 31 = 37. 37/7 = 5.28 -> 6 rows.
    // So 6 rows is safe for all months.
    
    const ROWS = 6;
    const TOTAL_CELLS = ROWS * 7;

    // Empty cells for days before start of month
    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="border-r border-b border-slate-100 bg-slate-50/30" />);
    }

    // Days of the month
    for (let day = 1; day <= totalDays; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const isToday = new Date().toDateString() === date.toDateString();
      const dayEvents = getFilteredEvents(date);

      days.push(
        <div key={day} className={`border-r border-b border-slate-100 p-2 hover:bg-slate-50 transition-colors group relative flex flex-col ${isToday ? 'bg-blue-50/30' : 'bg-white'}`}>
          <div className="flex justify-between items-start mb-1">
            <span className={`text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-[#0061FF] text-white shadow-md shadow-[#0061FF]/15' : 'text-slate-700'}`}>
              {day}
            </span>
            <button 
                onClick={(e) => {
                    e.stopPropagation();
                    handleDayClick(date);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-200 rounded text-slate-400 transition-all"
            >
              <Icons.Plus size={14} />
            </button>
          </div>
          
          <div className="space-y-1 overflow-y-auto scrollbar-hide flex-1">
            {dayEvents.map(event => (
              <div 
                key={event.id}
                className={`text-[11px] px-2 py-1 rounded border truncate cursor-pointer font-medium ${event.color} transition-transform hover:scale-[1.02] border-opacity-50 mb-1`}
                onClick={(e) => {
                    e.stopPropagation();
                    toast.info(`Event: ${event.title}`, { description: `${event.start.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - ${event.end.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}` });
                }}
              >
                {event.title}
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Fill the rest of the grid to complete 6 rows
    const filledCells = startDay + totalDays;
    const remainingCells = TOTAL_CELLS - filledCells;
    
    for (let i = 0; i < remainingCells; i++) {
        days.push(<div key={`empty-end-${i}`} className="border-r border-b border-slate-100 bg-slate-50/30" />);
    }

    return <div className="grid grid-cols-7 grid-rows-6 h-full border-l border-t border-slate-100 bg-white">{days}</div>;
  };

  const renderWeekView = () => {
      // Calculate start of the week (Sunday)
      const startOfWeek = new Date(currentDate);
      startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());

      const weekDays = [];
      for(let i=0; i<7; i++) {
          const day = new Date(startOfWeek);
          day.setDate(startOfWeek.getDate() + i);
          weekDays.push(day);
      }

      const hours = Array.from({ length: 24 }, (_, i) => i);

      return (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 flex flex-col overflow-x-auto min-w-0">
              <div className="grid grid-cols-8 border-b border-slate-200 bg-slate-50 sticky top-0 z-10 min-w-[700px]">
                  <div className="p-2 border-r border-slate-200 text-xs text-slate-400 text-center pt-8">GMT+7</div>
                  {weekDays.map((day, idx) => (
                      <div key={idx} className={`p-2 text-center border-r border-slate-200 ${day.toDateString() === new Date().toDateString() ? 'bg-blue-50/50' : ''}`}>
                          <div className={`text-xs font-bold mb-1 ${day.toDateString() === new Date().toDateString() ? 'text-blue-600' : 'text-slate-500'}`}>
                              {day.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}
                          </div>
                          <div className={`text-xl font-bold w-10 h-10 mx-auto flex items-center justify-center rounded-full ${day.toDateString() === new Date().toDateString() ? 'bg-blue-600 text-white shadow-md' : 'text-slate-700'}`}>
                              {day.getDate()}
                          </div>
                      </div>
                  ))}
              </div>
              <div className="flex-1 overflow-y-auto min-w-[700px]">
                  <div className="grid grid-cols-8">
                      {/* Time Column */}
                      <div className="border-r border-slate-100">
                          {hours.map(hour => (
                              <div key={hour} className="h-20 border-b border-slate-100 text-xs text-slate-400 text-right pr-2 pt-2 relative">
                                  {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
                              </div>
                          ))}
                      </div>
                      
                      {/* Days Columns */}
                      {weekDays.map((day, dayIdx) => {
                          const dayEvents = getFilteredEvents(day);
                          return (
                              <div key={dayIdx} className="border-r border-slate-100 relative group min-h-[960px]">
                                   {/* Background Grid Lines */}
                                   {hours.map(hour => (
                                      <div key={hour} className="h-20 border-b border-slate-50 absolute w-full top-0" style={{ top: `${hour * 80}px` }}></div>
                                   ))}

                                   {/* Events */}
                                   {dayEvents.map(event => {
                                      // Simple positioning logic based on start time hour
                                      const startHour = event.start.getHours();
                                      const startMin = event.start.getMinutes();
                                      const top = (startHour * 80) + (startMin / 60 * 80); 
                                      return (
                                          <div 
                                              key={event.id}
                                              className={`absolute left-1 right-1 p-2 rounded-lg text-xs border shadow-sm cursor-pointer hover:brightness-95 hover:scale-[1.02] transition-all z-10 ${event.color}`}
                                              style={{ top: `${top}px`, height: '70px' }} // Fixed height for simplicity in this demo
                                              onClick={(e) => {
                                                  e.stopPropagation();
                                                  toast.info(`Event: ${event.title}`);
                                              }}
                                          >
                                              <div className="font-bold truncate">{event.title}</div>
                                              <div className="opacity-80 truncate">{event.start.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                                          </div>
                                      );
                                   })}

                                   {/* Add Button on Hover (simplified to top) */}
                                   <button 
                                      className="absolute top-2 right-2 p-1 bg-slate-100 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-200 text-slate-500 z-20"
                                      onClick={() => handleDayClick(day)}
                                   >
                                      <Icons.Plus size={14} />
                                   </button>
                              </div>
                          );
                      })}
                  </div>
              </div>
            </div>
          </div>
      );
  };

  const renderDayView = () => {
      const day = currentDate;
      const hours = Array.from({ length: 24 }, (_, i) => i);
      const dayEvents = getFilteredEvents(day);

      return (
          <div className="flex-1 flex flex-col overflow-hidden">
              <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-center gap-2">
                  <div className={`text-3xl font-bold ${day.toDateString() === new Date().toDateString() ? 'text-blue-600' : 'text-slate-800'}`}>
                      {day.toLocaleDateString('en-US', { weekday: 'long' })}, {day.getDate()} {monthNames[day.getMonth()]}
                  </div>
              </div>
              
              <div className="flex-1 overflow-y-auto">
                  <div className="relative min-h-[960px]">
                      {hours.map(hour => (
                          <div key={hour} className="flex border-b border-slate-100 h-20">
                              <div className="w-20 border-r border-slate-100 text-xs text-slate-400 text-right pr-4 pt-4 flex-shrink-0">
                                  {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
                              </div>
                              <div className="flex-1 relative group">
                                  <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-slate-50"></div>
                                  <button 
                                      className="absolute top-2 right-4 p-1.5 bg-slate-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-100 text-slate-500"
                                      onClick={() => {
                                          const d = new Date(day);
                                          d.setHours(hour);
                                          handleDayClick(d);
                                      }}
                                  >
                                      <Icons.Plus size={16} />
                                  </button>
                              </div>
                          </div>
                      ))}

                      {/* Events Overlay */}
                      {dayEvents.map(event => {
                          const startHour = event.start.getHours();
                          const startMin = event.start.getMinutes();
                          const top = (startHour * 80) + (startMin / 60 * 80); 
                          
                          return (
                              <div 
                                  key={event.id}
                                  className={`absolute left-24 right-4 p-3 rounded-xl border shadow-md cursor-pointer hover:brightness-95 hover:scale-[1.01] transition-all z-10 ${event.color}`}
                                  style={{ top: `${top}px`, height: '76px' }}
                                  onClick={(e) => {
                                      e.stopPropagation();
                                      toast.info(`Event: ${event.title}`, { description: event.description || 'No description' });
                                  }}
                              >
                                  <div className="flex justify-between items-start">
                                      <div>
                                          <div className="font-bold text-base">{event.title}</div>
                                          <div className="opacity-80 text-sm flex items-center gap-1 mt-1">
                                              <Icons.Clock size={12} />
                                              {event.start.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {event.end.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                          </div>
                                          {event.location && (
                                              <div className="opacity-80 text-sm flex items-center gap-1 mt-0.5">
                                                  <Icons.MapPin size={12} />
                                                  {event.location}
                                              </div>
                                          )}
                                      </div>
                                      <div className="bg-white/20 p-1.5 rounded-lg">
                                          {event.type === 'google' ? <div className="text-xs font-bold">Google</div> : 
                                           event.type === 'zoho' ? <div className="text-xs font-bold">Zoho</div> :
                                           event.type === 'outlook' ? <div className="text-xs font-bold">Outlook</div> :
                                           <div className="text-xs font-bold">Personal</div>}
                                      </div>
                                  </div>
                              </div>
                          );
                      })}
                  </div>
              </div>
          </div>
      );
  };

  return (
    <div className="flex-1 flex flex-col bg-transparent p-8 h-full overflow-hidden">
      {/* Add Event Modal */}
      <AddEventModal 
        isOpen={isAddEventModalOpen} 
        onClose={() => setIsAddEventModalOpen(false)} 
        onAddEvent={handleAddEvent}
        initialDate={selectedDateForEvent || currentDate}
      />

      {/* Page Header */}
      <div className="flex items-center justify-between mb-8 shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">My Calendar</h2>
          <p className="text-slate-500">Manage your schedule and integrated calendars</p>
        </div>
        <div className="flex items-center gap-3">
           {/* Add Event Button - moved from inside calendar card to page header for consistency with 'Add Meeting' type actions usually being here */}
           <button 
            onClick={() => {
                setSelectedDateForEvent(new Date());
                setIsAddEventModalOpen(true);
            }}
            className="flex items-center gap-2 bg-[#0061FF] hover:bg-blue-600 text-white px-4 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-[#0061FF]/15"
          >
            <Icons.Plus size={18} />
            Add Event
          </button>
        </div>
      </div>

      {/* Main Calendar Card */}
      <div className="flex-1 flex overflow-hidden bg-white rounded-2xl border border-transparent shadow-[0_2px_10px_rgb(0,0,0,0.02)]">
        {/* Sidebar */}
        <div className="w-80 bg-slate-50 border-r border-slate-200 p-6 overflow-y-auto hidden xl:block">
          {/* Mini Calendar (Static for visual) */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="font-bold text-slate-900">{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</span>
              <div className="flex gap-1">
                <button onClick={handlePrev} className="p-1 hover:bg-slate-100 rounded text-slate-500"><Icons.ChevronLeft size={16} /></button>
                <button onClick={handleNext} className="p-1 hover:bg-slate-100 rounded text-slate-500"><Icons.ChevronRight size={16} /></button>
              </div>
            </div>
            <div className="grid grid-cols-7 text-center text-xs text-slate-400 mb-2">
              <div>S</div><div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div>
            </div>
            <div className="grid grid-cols-7 text-center text-sm gap-y-2">
              {Array.from({ length: 30 }).map((_, i) => (
                <div key={i} className={`w-8 h-8 flex items-center justify-center rounded-full mx-auto cursor-pointer hover:bg-slate-100 ${i + 1 === new Date().getDate() ? 'bg-blue-100 text-[#0061FF] font-bold' : 'text-slate-700'}`}>
                  {i + 1}
                </div>
              ))}
            </div>
          </div>

          {/* Connected Calendars */}
          <div className="mb-8">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Connected Calendars</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between group p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all cursor-pointer" onClick={() => toggleCalendar('google')}>
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${connectedCalendars.google ? 'bg-blue-500' : 'bg-slate-300'}`} />
                  <span className="text-sm font-medium text-slate-700">Google Calendar</span>
                </div>
                <div className={`w-9 h-5 rounded-full relative transition-colors ${connectedCalendars.google ? 'bg-[#0061FF]' : 'bg-slate-200'}`}>
                    <div className={`absolute top-[2px] left-[2px] bg-white w-4 h-4 rounded-full transition-transform ${connectedCalendars.google ? 'translate-x-4' : ''}`} />
                </div>
              </div>

              <div className="flex items-center justify-between group p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all cursor-pointer" onClick={() => toggleCalendar('zoho')}>
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${connectedCalendars.zoho ? 'bg-red-500' : 'bg-slate-300'}`} />
                  <span className="text-sm font-medium text-slate-700">Zoho Calendar</span>
                </div>
                <div className={`w-9 h-5 rounded-full relative transition-colors ${connectedCalendars.zoho ? 'bg-[#0061FF]' : 'bg-slate-200'}`}>
                    <div className={`absolute top-[2px] left-[2px] bg-white w-4 h-4 rounded-full transition-transform ${connectedCalendars.zoho ? 'translate-x-4' : ''}`} />
                </div>
              </div>

              <div className="flex items-center justify-between group p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all cursor-pointer" onClick={() => toggleCalendar('outlook')}>
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${connectedCalendars.outlook ? 'bg-sky-500' : 'bg-slate-300'}`} />
                  <span className="text-sm font-medium text-slate-700">Outlook Calendar</span>
                </div>
                <div className={`w-9 h-5 rounded-full relative transition-colors ${connectedCalendars.outlook ? 'bg-[#0061FF]' : 'bg-slate-200'}`}>
                    <div className={`absolute top-[2px] left-[2px] bg-white w-4 h-4 rounded-full transition-transform ${connectedCalendars.outlook ? 'translate-x-4' : ''}`} />
                </div>
              </div>
            </div>
            
            <button className="mt-4 w-full flex items-center justify-center gap-2 py-2 border border-dashed border-slate-300 rounded-xl text-sm font-medium text-slate-500 hover:border-[#0061FF] hover:text-[#0061FF] transition-all">
                <Icons.Plus size={16} />
                <span>Add New Calendar</span>
            </button>
          </div>

          {/* Upcoming Events */}
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Upcoming Events</h3>
            <div className="space-y-4">
              {events.filter(e => e.start >= new Date()).sort((a,b) => a.start.getTime() - b.start.getTime()).slice(0, 3).map(event => (
                 <div key={event.id} className="flex gap-3 items-center p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all cursor-pointer">
                    <div className="flex flex-col items-center justify-center w-12 h-12 bg-white rounded-xl border border-slate-100 shadow-sm shrink-0">
                        <span className="text-[10px] text-red-500 font-bold uppercase">{event.start.toLocaleString('default', { month: 'short' })}</span>
                        <span className="text-lg font-bold text-slate-900 leading-none">{event.start.getDate()}</span>
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{event.title}</h4>
                        <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                            <Icons.Clock size={12} />
                            {event.start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                    </div>
                 </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Calendar View Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-white">
          {/* Calendar View Controls - Moved inside the card area to separate from page title */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
             <div className="text-lg font-bold text-slate-700">
                {view === 'month' ? 'Month View' : view === 'week' ? 'Week View' : 'Day View'}
             </div>
             <div className="flex bg-slate-100 p-1 rounded-xl">
                <button 
                    onClick={() => setView('month')}
                    className={`px-3 py-1.5 text-sm font-bold transition-all rounded-lg ${view === 'month' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Month
                </button>
                <button 
                    onClick={() => setView('week')}
                    className={`px-3 py-1.5 text-sm font-bold transition-all rounded-lg ${view === 'week' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Week
                </button>
                <button 
                    onClick={() => setView('day')}
                    className={`px-3 py-1.5 text-sm font-bold transition-all rounded-lg ${view === 'day' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Day
                </button>
              </div>
          </div>

          {view === 'month' && (
             <>
                {/* Weekday Header for Month View */}
                <div className="grid grid-cols-7 border-b border-slate-200">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                    <div key={day} className="py-3 px-4 text-center text-sm font-semibold text-slate-600 bg-slate-50/50">
                        {day}
                    </div>
                    ))}
                </div>
                {renderMonthView()}
             </>
          )}

          {view === 'week' && renderWeekView()}
          
          {view === 'day' && renderDayView()}
        </div>
      </div>
    </div>
  );
}
