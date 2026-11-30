import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Icons } from './Icons';
import { toast } from 'sonner';
import { AddEventModal } from './AddEventModal';

type CalendarSource = 'google' | 'zoho' | 'outlook' | 'internal';

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type: CalendarSource;
  color: string;
  location?: string;
  description?: string;
}

/** Build a sample date `offset` days from today at the given local time. */
const at = (offset: number, hour: number, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  d.setHours(hour, minute, 0, 0);
  return d;
};

const SAMPLE_EVENTS: CalendarEvent[] = [
  { id: '1', title: 'Product Review', start: at(-2, 10), end: at(-2, 11), type: 'google', color: 'bg-blue-100 text-blue-700 border-blue-200', location: 'Google Meet' },
  { id: '2', title: 'Team Sync', start: at(0, 9, 30), end: at(0, 10), type: 'zoho', color: 'bg-red-100 text-red-700 border-red-200', location: 'Zoho Meeting' },
  { id: '6', title: 'Weekly 1:1', start: at(0, 14), end: at(0, 14, 30), type: 'google', color: 'bg-blue-100 text-blue-700 border-blue-200', location: 'Google Meet' },
  { id: '3', title: 'Client Demo', start: at(2, 13), end: at(2, 14), type: 'internal', color: 'bg-purple-100 text-purple-700 border-purple-200', location: 'Minutex' },
  { id: '4', title: 'Q1 Planning', start: at(5, 10), end: at(5, 12), type: 'google', color: 'bg-blue-100 text-blue-700 border-blue-200', location: 'Conference Room A' },
  { id: '5', title: 'Design Review', start: at(8, 15), end: at(8, 16), type: 'outlook', color: 'bg-sky-100 text-sky-700 border-sky-200', location: 'Microsoft Teams' },
];

const SOURCE_META: Record<CalendarSource, { label: string; dot: string; bar: string }> = {
  google: { label: 'Google', dot: 'bg-blue-500', bar: 'bg-blue-500' },
  zoho: { label: 'Zoho', dot: 'bg-red-500', bar: 'bg-red-500' },
  outlook: { label: 'Outlook', dot: 'bg-sky-500', bar: 'bg-sky-500' },
  internal: { label: 'Personal', dot: 'bg-purple-500', bar: 'bg-purple-500' },
};

const WEEKDAYS = [
  { short: 'S', long: 'Sunday' },
  { short: 'M', long: 'Monday' },
  { short: 'T', long: 'Tuesday' },
  { short: 'W', long: 'Wednesday' },
  { short: 'T', long: 'Thursday' },
  { short: 'F', long: 'Friday' },
  { short: 'S', long: 'Saturday' },
];

const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FF]/50 focus-visible:ring-offset-2';

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const formatTime = (d: Date) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const formatMonth = (d: Date) => d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
const formatLongDay = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

const relativeDayLabel = (d: Date) => {
  const today = startOfDay(new Date());
  if (isSameDay(d, today)) return 'Today';
  if (isSameDay(d, addDays(today, 1))) return 'Tomorrow';
  return d.toLocaleDateString('en-US', { weekday: 'long' });
};

export function MyCalendar() {
  const today = startOfDay(new Date());
  const [view, setView] = useState<'month' | 'agenda'>('month');
  const [visibleMonth, setVisibleMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<Date>(today);
  const [events, setEvents] = useState<CalendarEvent[]>(SAMPLE_EVENTS);
  const [isAddEventModalOpen, setIsAddEventModalOpen] = useState(false);
  const [modalDate, setModalDate] = useState<Date>(today);
  const [connectedCalendars, setConnectedCalendars] = useState({ google: true, zoho: false, outlook: false });

  // Roving focus: when the selection moves via keyboard, move focus with it.
  const focusPending = useRef(false);
  const gridRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!focusPending.current) return;
    focusPending.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${dayKey(selectedDate)}"]`)?.focus();
  }, [selectedDate, visibleMonth]);

  const visibleEvents = useMemo(
    () =>
      events
        .filter((e) => e.type === 'internal' || connectedCalendars[e.type])
        .sort((a, b) => a.start.getTime() - b.start.getTime()),
    [events, connectedCalendars],
  );

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const e of visibleEvents) {
      const k = dayKey(e.start);
      const list = map.get(k);
      if (list) list.push(e);
      else map.set(k, [e]);
    }
    return map;
  }, [visibleEvents]);

  const eventsOn = (d: Date) => eventsByDay.get(dayKey(d)) ?? [];

  const selectDate = (d: Date, moveFocus = false) => {
    focusPending.current = moveFocus;
    setSelectedDate(d);
    if (d.getMonth() !== visibleMonth.getMonth() || d.getFullYear() !== visibleMonth.getFullYear()) {
      setVisibleMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    }
  };

  const shiftMonth = (delta: number) => {
    const next = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + delta, 1);
    setVisibleMonth(next);
    // Keep the selection inside the visible month (same day number, clamped).
    const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
    setSelectedDate(new Date(next.getFullYear(), next.getMonth(), Math.min(selectedDate.getDate(), lastDay)));
  };

  const goToToday = () => selectDate(today);

  const openAddEvent = (d: Date) => {
    // Noon avoids the date shifting a day when the modal serialises it via toISOString().
    const noon = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
    setModalDate(noon);
    setIsAddEventModalOpen(true);
  };

  const handleAddEvent = (newEvent: CalendarEvent) => {
    setEvents((prev) => [...prev, newEvent]);
    selectDate(startOfDay(newEvent.start));
  };

  const toggleCalendar = (type: 'google' | 'zoho' | 'outlook') => {
    const enabled = !connectedCalendars[type];
    setConnectedCalendars((prev) => ({ ...prev, [type]: enabled }));
    const name = `${SOURCE_META[type].label} Calendar`;
    if (enabled) toast.success(`Connected to ${name}`);
    else toast.info(`Disconnected from ${name}`);
  };

  const showEvent = (event: CalendarEvent) => {
    toast.info(event.title, {
      description: `${formatTime(event.start)} – ${formatTime(event.end)}${event.location ? ` · ${event.location}` : ''}`,
    });
  };

  const handleGridKeyDown = (e: React.KeyboardEvent) => {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in moves) {
      e.preventDefault();
      selectDate(addDays(selectedDate, moves[e.key]), true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectDate(addDays(selectedDate, -selectedDate.getDay()), true);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectDate(addDays(selectedDate, 6 - selectedDate.getDay()), true);
    }
  };

  // ---------- Pieces ----------

  const renderEventRow = (event: CalendarEvent) => {
    const meta = SOURCE_META[event.type];
    return (
      <li key={event.id}>
        <button
          type="button"
          onClick={() => showEvent(event)}
          className={`w-full min-h-[56px] flex items-stretch gap-3 p-3 rounded-xl text-left hover:bg-slate-50 active:bg-slate-100 transition-colors ${FOCUS_RING}`}
        >
          <span className={`w-1 rounded-full shrink-0 ${meta.bar}`} aria-hidden="true" />
          <span className="flex-1 min-w-0">
            <span className="block text-sm font-bold text-slate-900 truncate">{event.title}</span>
            <span className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
              <Icons.Clock size={12} aria-hidden="true" className="shrink-0" />
              <span>
                {formatTime(event.start)} – {formatTime(event.end)}
              </span>
            </span>
            {event.location && (
              <span className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 min-w-0">
                <Icons.MapPin size={12} aria-hidden="true" className="shrink-0" />
                <span className="truncate">{event.location}</span>
              </span>
            )}
          </span>
          <span className="self-center shrink-0 text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded-md">
            {meta.label}
          </span>
        </button>
      </li>
    );
  };

  const renderAddEventButton = (date: Date, label = 'Add event') => (
    <button
      type="button"
      onClick={() => openAddEvent(date)}
      aria-label={`${label} on ${formatLongDay(date)}`}
      className={`inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-xl bg-[#0061FF]/10 text-[#0061FF] text-sm font-bold hover:bg-[#0061FF]/15 active:bg-[#0061FF]/20 transition-colors ${FOCUS_RING}`}
    >
      <Icons.Plus size={16} aria-hidden="true" />
      {label}
    </button>
  );

  const renderMonthGrid = () => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const startPad = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells: (Date | null)[] = [
      ...Array.from({ length: startPad }, () => null),
      ...Array.from({ length: totalDays }, (_, i) => new Date(year, month, i + 1)),
    ];
    while (cells.length % 7 !== 0) cells.push(null);
    const rows: (Date | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));

    return (
      <div ref={gridRef} role="grid" aria-label={formatMonth(visibleMonth)} onKeyDown={handleGridKeyDown}>
        <div role="row" className="grid grid-cols-7 mb-1">
          {WEEKDAYS.map((w) => (
            <div key={w.long} role="columnheader" className="py-2 text-center text-xs font-bold text-slate-500">
              <abbr title={w.long} className="no-underline">
                {w.short}
              </abbr>
            </div>
          ))}
        </div>
        {rows.map((row, r) => (
          <div role="row" key={r} className="grid grid-cols-7 gap-y-1">
            {row.map((date, c) => {
              if (!date) return <div role="gridcell" key={`pad-${r}-${c}`} aria-hidden="true" />;
              const dayEvents = eventsOn(date);
              const isToday = isSameDay(date, today);
              const isSelected = isSameDay(date, selectedDate);
              const count = dayEvents.length;
              const name = `${formatLongDay(date)}${isToday ? ', today' : ''}, ${
                count === 0 ? 'no events' : count === 1 ? '1 event' : `${count} events`
              }`;
              return (
                <div role="gridcell" key={dayKey(date)} aria-selected={isSelected} className="flex justify-center">
                  <button
                    type="button"
                    data-day={dayKey(date)}
                    tabIndex={isSelected ? 0 : -1}
                    aria-label={name}
                    aria-pressed={isSelected}
                    aria-current={isToday ? 'date' : undefined}
                    onClick={() => selectDate(date)}
                    className={`relative w-11 h-12 flex flex-col items-center justify-center rounded-xl text-sm transition-colors ${FOCUS_RING} ${
                      isSelected
                        ? 'bg-[#0061FF] text-white font-bold shadow-md shadow-[#0061FF]/20'
                        : isToday
                          ? 'bg-[#0061FF]/10 text-[#0061FF] font-bold'
                          : 'text-slate-700 font-semibold hover:bg-slate-100 active:bg-slate-200'
                    }`}
                  >
                    <span aria-hidden="true">{date.getDate()}</span>
                    <span className="flex gap-0.5 h-1.5 mt-1" aria-hidden="true">
                      {dayEvents.slice(0, 3).map((e) => (
                        <span
                          key={e.id}
                          className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : SOURCE_META[e.type].dot}`}
                        />
                      ))}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  const renderSelectedDay = () => {
    const dayEvents = eventsOn(selectedDate);
    return (
      <section
        aria-labelledby="selected-day-heading"
        className="bg-white rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.02)] p-4"
      >
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{relativeDayLabel(selectedDate)}</p>
            <h3 id="selected-day-heading" className="text-base font-bold text-slate-900 truncate">
              {selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </h3>
          </div>
          {renderAddEventButton(selectedDate)}
        </div>
        <div aria-live="polite">
          {dayEvents.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No events scheduled for this day.</p>
          ) : (
            <ul className="-mx-1 divide-y divide-slate-100">
              {dayEvents.map(renderEventRow)}
            </ul>
          )}
        </div>
      </section>
    );
  };

  const renderAgenda = () => {
    const upcoming = visibleEvents.filter((e) => e.end >= today);
    if (upcoming.length === 0) {
      return (
        <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.02)] p-6 text-center">
          <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-[#0061FF]/10 text-[#0061FF] flex items-center justify-center">
            <Icons.Calendar size={22} aria-hidden="true" />
          </div>
          <p className="text-sm font-bold text-slate-900">No upcoming events</p>
          <p className="text-sm text-slate-500 mt-1 mb-4">Add an event or connect a calendar to see it here.</p>
          {renderAddEventButton(today)}
        </div>
      );
    }
    const groups: { date: Date; items: CalendarEvent[] }[] = [];
    for (const e of upcoming) {
      const d = startOfDay(e.start);
      const last = groups[groups.length - 1];
      if (last && isSameDay(last.date, d)) last.items.push(e);
      else groups.push({ date: d, items: [e] });
    }
    return (
      <div className="space-y-4">
        {groups.map(({ date, items }) => {
          const headingId = `agenda-${dayKey(date)}`;
          return (
            <section key={headingId} aria-labelledby={headingId}>
              <div className="flex items-baseline justify-between px-1 mb-2">
                <h3 id={headingId} className="text-sm font-bold text-slate-900">
                  {relativeDayLabel(date)}
                  <span className="font-semibold text-slate-500">
                    {' · '}
                    {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </h3>
                <span className="text-xs font-semibold text-slate-500">
                  {items.length} {items.length === 1 ? 'event' : 'events'}
                </span>
              </div>
              <ul className="bg-white rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.02)] p-1 divide-y divide-slate-100">
                {items.map(renderEventRow)}
              </ul>
            </section>
          );
        })}
      </div>
    );
  };

  const renderConnectedCalendars = () => (
    <section aria-labelledby="connected-cal-heading" className="bg-white rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.02)] p-4">
      <h3 id="connected-cal-heading" className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
        Connected calendars
      </h3>
      <ul>
        {(['google', 'zoho', 'outlook'] as const).map((type) => {
          const on = connectedCalendars[type];
          return (
            <li key={type}>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                onClick={() => toggleCalendar(type)}
                className={`w-full min-h-[48px] flex items-center justify-between gap-3 px-2 rounded-xl hover:bg-slate-50 transition-colors ${FOCUS_RING}`}
              >
                <span className="flex items-center gap-3">
                  <span className={`w-2.5 h-2.5 rounded-full ${on ? SOURCE_META[type].dot : 'bg-slate-300'}`} aria-hidden="true" />
                  <span className="text-sm font-semibold text-slate-700">{SOURCE_META[type].label} Calendar</span>
                </span>
                <span
                  aria-hidden="true"
                  className={`w-11 h-6 rounded-full relative transition-colors ${on ? 'bg-[#0061FF]' : 'bg-slate-300'}`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${on ? 'translate-x-5' : ''}`}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );

  const isViewingCurrentMonth =
    visibleMonth.getMonth() === today.getMonth() && visibleMonth.getFullYear() === today.getFullYear();

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8">
      {isAddEventModalOpen && (
        <AddEventModal
          key={modalDate.getTime()}
          isOpen
          onClose={() => setIsAddEventModalOpen(false)}
          onAddEvent={handleAddEvent}
          initialDate={modalDate}
        />
      )}

      {/* Page header */}
      <div className="flex items-start justify-between gap-3 mb-5">
        <div className="min-w-0">
          <h2 className="text-2xl font-bold text-slate-900 mb-1">My Calendar</h2>
          <p className="text-sm text-slate-500">Your schedule across connected calendars.</p>
        </div>
        <button
          type="button"
          onClick={() => openAddEvent(view === 'month' ? selectedDate : today)}
          aria-label="Add event"
          className={`shrink-0 w-11 h-11 flex items-center justify-center rounded-xl bg-[#0061FF] text-white shadow-lg shadow-[#0061FF]/15 hover:bg-blue-600 active:bg-blue-700 transition-colors ${FOCUS_RING}`}
        >
          <Icons.Plus size={20} aria-hidden="true" />
        </button>
      </div>

      {/* View toggle */}
      <div
        role="group"
        aria-label="Calendar view"
        className="grid grid-cols-2 gap-1 p-1 mb-4 bg-white/70 backdrop-blur-xl border border-white/50 rounded-xl shadow-sm"
      >
        {(['month', 'agenda'] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => setView(v)}
            className={`h-10 flex items-center justify-center gap-1.5 rounded-lg text-sm font-bold transition-all ${FOCUS_RING} ${
              view === v ? 'bg-[#0061FF] text-white shadow-sm' : 'text-slate-600 hover:text-[#0061FF]'
            }`}
          >
            {v === 'month' ? <Icons.Grid size={16} aria-hidden="true" /> : <Icons.List size={16} aria-hidden="true" />}
            {v === 'month' ? 'Month' : 'Agenda'}
          </button>
        ))}
      </div>

      {view === 'month' ? (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.02)] p-3">
            {/* Month navigation */}
            <div className="flex items-center justify-between gap-2 mb-1">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className={`w-11 h-11 flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 active:bg-slate-200 transition-colors ${FOCUS_RING}`}
              >
                <Icons.ChevronLeft size={20} aria-hidden="true" />
              </button>
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="text-base font-bold text-slate-900 truncate" aria-live="polite">
                  {formatMonth(visibleMonth)}
                </h3>
                {!(isViewingCurrentMonth && isSameDay(selectedDate, today)) && (
                  <button
                    type="button"
                    onClick={goToToday}
                    className={`h-8 px-3 rounded-lg text-xs font-bold text-[#0061FF] bg-[#0061FF]/10 hover:bg-[#0061FF]/15 transition-colors ${FOCUS_RING}`}
                  >
                    Today
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className={`w-11 h-11 flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 active:bg-slate-200 transition-colors ${FOCUS_RING}`}
              >
                <Icons.ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
            {renderMonthGrid()}
          </div>

          {renderSelectedDay()}
          {renderConnectedCalendars()}
        </div>
      ) : (
        <div className="space-y-4">
          {renderAgenda()}
          {renderConnectedCalendars()}
        </div>
      )}
    </div>
  );
}
