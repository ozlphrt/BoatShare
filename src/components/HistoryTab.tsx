'use client';

import React, { useState, useMemo } from 'react';
import {
  Compass,
  Fuel,
  Waves,
  Wrench,
  Calendar,
  CalendarDays,
  List,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  ExternalLink,
  User,
  Filter,
  Clock,
  Pencil,
} from 'lucide-react';
import { LogEntry, LogEntryKind } from '@/lib/types';
import { formatTurkishDate, formatOwnerName, getTodayTurkey } from '@/lib/calculations';

interface HistoryTabProps {
  entries: LogEntry[];
  onViewReceipt: (path: string) => void;
  onEditEntry: (entry: LogEntry) => void;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAYS_OF_WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const KIND_DOT_COLORS: Record<LogEntryKind, string> = {
  checkin: 'bg-emerald-500',
  refill: 'bg-amber-500',
  pumpout: 'bg-sky-500',
  maintenance: 'bg-indigo-500',
};

export function HistoryTab({
  entries,
  onViewReceipt,
  onEditEntry,
}: HistoryTabProps) {
  const [filterKind, setFilterKind] = useState<LogEntryKind | 'all'>('all');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  const todayStr = getTodayTurkey();
  const initialDateStr = entries[0]?.event_date || todayStr;
  const initialDateObj = new Date(initialDateStr + 'T00:00:00');
  const [selectedDate, setSelectedDate] = useState<string>(initialDateStr);
  const [viewYear, setViewYear] = useState<number>(
    !isNaN(initialDateObj.getTime()) ? initialDateObj.getFullYear() : new Date().getFullYear()
  );
  const [viewMonth, setViewMonth] = useState<number>(
    !isNaN(initialDateObj.getTime()) ? initialDateObj.getMonth() : new Date().getMonth()
  );

  // Filter entries
  const filteredEntries = useMemo(
    () =>
      entries.filter((entry) => {
        if (filterKind === 'all') return true;
        return entry.kind === filterKind;
      }),
    [entries, filterKind]
  );

  // Group filtered entries by YYYY-MM-DD for Calendar View
  const entriesByDate = useMemo(() => {
    const map = new Map<string, LogEntry[]>();
    for (const entry of filteredEntries) {
      const list = map.get(entry.event_date);
      if (list) {
        list.push(entry);
      } else {
        map.set(entry.event_date, [entry]);
      }
    }
    return map;
  }, [filteredEntries]);

  const selectedDayEntries = useMemo(
    () => entriesByDate.get(selectedDate) ?? [],
    [entriesByDate, selectedDate]
  );

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay();
  const mondayFirstIndex = (firstDayIndex + 6) % 7;

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToToday = () => {
    const todayObj = new Date(todayStr + 'T00:00:00');
    setSelectedDate(todayStr);
    setViewYear(todayObj.getFullYear());
    setViewMonth(todayObj.getMonth());
  };

  const getKindBadge = (kind: LogEntryKind) => {
    switch (kind) {
      case 'checkin':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-black px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/40">
            <Compass className="w-3.5 h-3.5" /> Check-out
          </span>
        );
      case 'refill':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-black px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40">
            <Fuel className="w-3.5 h-3.5" /> Refill
          </span>
        );
      case 'pumpout':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-black px-2.5 py-1 rounded-lg bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-500/40">
            <Waves className="w-3.5 h-3.5" /> Pump-out
          </span>
        );
      case 'maintenance':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-black px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-500/40">
            <Wrench className="w-3.5 h-3.5" /> Maintenance
          </span>
        );
    }
  };

  const renderEntryCard = (entry: LogEntry) => (
    <div
      key={entry.id}
      onClick={() => onEditEntry(entry)}
      className="w-full rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] p-4 sm:p-5 shadow-xl relative overflow-hidden backdrop-blur-md transition-all duration-200 cursor-pointer hover:border-amber-500/50 hover:shadow-2xl active:scale-[0.99] group space-y-3.5"
    >
      {/* Top Header: Badge, Date, Edit Indicator, and Receipt */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          {getKindBadge(entry.kind)}
          <div className="flex items-center text-xs font-bold text-[var(--text-muted)] gap-1">
            <Calendar className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-[var(--foreground)]">{formatTurkishDate(entry.event_date)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {entry.receipt_path && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onViewReceipt(entry.receipt_path!);
              }}
              className="px-2.5 py-1 rounded-lg bg-black/10 dark:bg-white/10 hover:bg-amber-500/20 text-[11px] font-bold text-amber-500 flex items-center gap-1 border border-amber-500/30 cursor-pointer transition-colors"
              aria-label="View receipt photo"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Receipt</span>
              <ExternalLink className="w-3 h-3 text-[var(--text-muted)]" />
            </button>
          )}

          <span className="flex items-center gap-1 text-[11px] font-bold text-[var(--text-muted)] group-hover:text-amber-500 transition-colors">
            <Pencil className="w-3 h-3" />
            <span>Edit</span>
          </span>
        </div>
      </div>

      {/* Big Numbers Body by Entry Kind */}

      {/* 1. CHECK-OUT */}
      {entry.kind === 'checkin' && (
        <div
          className={`grid ${
            entry.tank_status !== null ? 'grid-cols-3' : 'grid-cols-2'
          } divide-x divide-[var(--card-border)] rounded-xl bg-[var(--subcard-bg)] dark:bg-black/25 border border-[var(--subcard-border)] overflow-hidden`}
        >
          {/* Engine */}
          <div className="p-3 sm:p-3.5 flex flex-col justify-between min-h-[76px]">
            <span className="text-[10px] sm:text-xs uppercase font-extrabold text-[var(--text-muted)] tracking-wider truncate">
              Engine
            </span>
            <div className="flex items-baseline gap-1 mt-auto">
              <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-[var(--foreground)]">
                {entry.engine_hours !== null ? entry.engine_hours.toFixed(1) : '—'}
              </span>
              <span className="text-xs font-bold text-[var(--text-muted)]">h</span>
            </div>
          </div>

          {/* Fuel Left */}
          <div className="p-3 sm:p-3.5 flex flex-col justify-between min-h-[76px]">
            <span className="text-[10px] sm:text-xs uppercase font-extrabold text-[var(--text-muted)] tracking-wider truncate">
              Fuel Left
            </span>
            <div className="flex items-baseline gap-1 mt-auto">
              <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-[var(--foreground)]">
                {entry.fuel_left_liters !== null ? Math.round(entry.fuel_left_liters) : '—'}
              </span>
              <span className="text-xs font-bold text-[var(--text-muted)]">L</span>
            </div>
          </div>

          {/* Sanitation (legacy entries only) */}
          {entry.tank_status !== null && (
            <div className="p-3 sm:p-3.5 flex flex-col justify-between min-h-[76px]">
              <span className="text-[10px] sm:text-xs uppercase font-extrabold text-[var(--text-muted)] tracking-wider truncate">
                Sanitation
              </span>
              <div className="flex items-center mt-auto h-7">
                <span
                  className={`inline-flex items-center justify-center h-6.5 text-xs sm:text-sm font-black px-2.5 rounded-lg ${
                    entry.tank_status === 'needed'
                      ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-500/40'
                      : entry.tank_status === 'soon'
                      ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40'
                      : 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/40'
                  }`}
                >
                  {entry.tank_status === 'needed'
                    ? 'Needed'
                    : entry.tank_status === 'soon'
                    ? 'Soon'
                    : 'OK'}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. REFILL */}
      {entry.kind === 'refill' && (
        <div
          className={`grid ${
            entry.cost ? 'grid-cols-3' : 'grid-cols-2'
          } divide-x divide-[var(--card-border)] rounded-xl bg-[var(--subcard-bg)] dark:bg-black/25 border border-[var(--subcard-border)] overflow-hidden`}
        >
          <div className="p-3 sm:p-3.5 flex flex-col justify-between min-h-[76px]">
            <span className="text-[10px] sm:text-xs uppercase font-extrabold text-[var(--text-muted)] tracking-wider truncate">
              Added
            </span>
            <div className="flex items-baseline gap-1 mt-auto">
              <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-emerald-800 dark:text-emerald-400">
                +{entry.fuel_added_liters !== null ? entry.fuel_added_liters.toFixed(1) : '—'}
              </span>
              <span className="text-xs font-bold text-[var(--text-muted)]">L</span>
            </div>
          </div>

          <div className="p-3 sm:p-3.5 flex flex-col justify-between min-h-[76px]">
            <span className="text-[10px] sm:text-xs uppercase font-extrabold text-[var(--text-muted)] tracking-wider truncate">
              Total in Tank
            </span>
            <div className="flex items-baseline gap-1 mt-auto">
              <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-[var(--foreground)]">
                {entry.fuel_left_liters !== null ? Math.round(entry.fuel_left_liters) : '—'}
              </span>
              <span className="text-xs font-bold text-[var(--text-muted)]">L</span>
            </div>
          </div>

          {entry.cost ? (
            <div className="p-3 sm:p-3.5 flex flex-col justify-between min-h-[76px]">
              <span className="text-[10px] sm:text-xs uppercase font-extrabold text-[var(--text-muted)] tracking-wider truncate">
                Expense
              </span>
              <div className="flex items-baseline mt-auto">
                <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-amber-600 dark:text-amber-500">
                  ₺{Number(entry.cost).toLocaleString('tr-TR')}
                </span>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* 3. PUMP-OUT */}
      {entry.kind === 'pumpout' && (
        <div className="p-3 sm:p-3.5 rounded-xl bg-[var(--subcard-bg)] dark:bg-black/25 border border-[var(--subcard-border)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-500/40">
              <Waves className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-black text-[var(--foreground)]">
                Waste Tank Pump-out
              </h4>
              <p className="text-xs text-[var(--text-muted)] font-medium">Emptied in port</p>
            </div>
          </div>

          <span className="text-xs sm:text-sm font-black px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/40">
            OK / Cleared
          </span>
        </div>
      )}

      {/* 4. MAINTENANCE */}
      {entry.kind === 'maintenance' && (
        <div className="space-y-3 pt-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="block text-[10px] sm:text-xs uppercase font-extrabold text-[var(--text-muted)] tracking-wider">
                Service
              </span>
              <h4 className="text-base sm:text-lg font-black text-[var(--foreground)] mt-0.5">
                {entry.job_name || 'Maintenance Task'}
              </h4>
            </div>

            <div className="flex items-center gap-3 text-right shrink-0">
              {entry.engine_hours !== null && (
                <div>
                  <span className="block text-[10px] sm:text-xs uppercase font-extrabold text-[var(--text-muted)] tracking-wider">
                    Meter
                  </span>
                  <div className="flex items-baseline gap-1 mt-0.5 justify-end">
                    <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-[var(--foreground)]">
                      {Math.round(entry.engine_hours)}
                    </span>
                    <span className="text-xs font-bold text-[var(--text-muted)]">h</span>
                  </div>
                </div>
              )}

              {entry.cost ? (
                <div>
                  <span className="block text-[10px] sm:text-xs uppercase font-extrabold text-[var(--text-muted)] tracking-wider">
                    Cost
                  </span>
                  <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-amber-500 mt-0.5 block">
                    ₺{Number(entry.cost).toLocaleString('tr-TR')}
                  </span>
                </div>
              ) : null}
            </div>
          </div>

          {entry.items && entry.items.length > 0 && (
            <div className="pt-2 border-t border-[var(--card-border)]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                Work performed:
              </p>
              <ul className="space-y-1">
                {entry.items.map((it) => (
                  <li
                    key={it.id}
                    className="text-xs text-[var(--foreground)] flex items-start gap-1.5"
                  >
                    <span className="text-amber-500 font-bold">•</span>
                    <span>{it.description}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Author footer */}
      <div className="pt-2 border-t border-[var(--card-border)] flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span className="flex items-center gap-1.5">
          <User className="w-3.5 h-3.5 text-amber-500" />
          <span>Logged by:</span>
          <strong className="text-[var(--foreground)] font-bold">
            {formatOwnerName(entry.author_name || entry.author_email)}
          </strong>
        </span>

        <span title="Actual recorded timestamp" className="font-mono text-[11px]">
          {new Date(entry.created_at).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>
    </div>
  );

  return (
    <div className="space-y-4 pb-20">
      {/* Title & View Mode Toggle */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-xl bg-amber-500/15 text-amber-500 border border-amber-500/30 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-black text-[var(--foreground)] tracking-tight truncate">
              Boat Log History
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5 font-medium truncate">
              {viewMode === 'list'
                ? 'Click any entry to edit or correct values'
                : 'Select a day to inspect or edit logs'}
            </p>
          </div>
        </div>

        {/* List / Calendar Segmented Toggle */}
        <div
          className="flex items-center p-1 rounded-xl bg-[var(--surface-card)] border border-[var(--card-border)] shadow-sm shrink-0"
          role="group"
          aria-label="History view mode"
        >
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
              viewMode === 'list'
                ? 'bg-gradient-to-r from-[#d48b32] to-[#b87322] text-[#05080e] shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--foreground)]'
            }`}
            aria-label="List view"
            aria-pressed={viewMode === 'list'}
          >
            <List className="w-3.5 h-3.5" />
            <span>List</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
              viewMode === 'calendar'
                ? 'bg-gradient-to-r from-[#d48b32] to-[#b87322] text-[#05080e] shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--foreground)]'
            }`}
            aria-label="Calendar view"
            aria-pressed={viewMode === 'calendar'}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Calendar</span>
          </button>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
        <span className="text-[var(--text-muted)] flex items-center gap-1 pr-1 font-extrabold text-[11px] uppercase tracking-wider shrink-0">
          <Filter className="w-3.5 h-3.5" />
          Filter:
        </span>
        {(
          [
            { id: 'all', label: 'All Entries' },
            { id: 'checkin', label: 'Check-out' },
            { id: 'refill', label: 'Refill' },
            { id: 'pumpout', label: 'Pump-out' },
            { id: 'maintenance', label: 'Maintenance' },
          ] as const
        ).map((tab) => {
          const isActive = filterKind === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterKind(tab.id)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl font-black transition-all shrink-0 border text-xs sm:text-sm cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-[#d48b32] to-[#b87322] text-[#05080e] border-amber-300/40 shadow-md shadow-black/20'
                  : 'bg-[var(--surface-card)] text-[var(--text-muted)] border-[var(--card-border)] hover:text-[var(--foreground)] hover:border-slate-600/40 font-bold'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* VIEW MODE: LIST */}
      {viewMode === 'list' ? (
        filteredEntries.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] text-center text-[var(--text-muted)] text-sm shadow-xl">
            No records match the selected filter.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredEntries.map((entry) => renderEntryCard(entry))}
          </div>
        )
      ) : (
        /* VIEW MODE: CALENDAR */
        <div className="space-y-4">
          <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] p-4 shadow-xl space-y-3">
            {/* Month Header */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-2 rounded-xl bg-[var(--subcard-bg)] border border-[var(--subcard-border)] hover:border-amber-500/50 text-[var(--foreground)] transition-colors cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-black text-[var(--foreground)] tracking-tight">
                  {MONTH_NAMES[viewMonth]} {viewYear}
                </h3>
                <button
                  type="button"
                  onClick={handleGoToToday}
                  className="text-[11px] font-extrabold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 hover:bg-amber-500/25 transition-colors cursor-pointer"
                >
                  Today
                </button>
              </div>

              <button
                type="button"
                onClick={handleNextMonth}
                className="p-2 rounded-xl bg-[var(--subcard-bg)] border border-[var(--subcard-border)] hover:border-amber-500/50 text-[var(--foreground)] transition-colors cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Weekday Header */}
            <div className="grid grid-cols-7 gap-1 text-center">
              {DAYS_OF_WEEK.map((day) => (
                <div
                  key={day}
                  className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)] py-1"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Day Grid */}
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: mondayFirstIndex }).map((_, i) => (
                <div key={`empty-${i}`} className="h-11 sm:h-12" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const mm = String(viewMonth + 1).padStart(2, '0');
                const dd = String(day).padStart(2, '0');
                const dateStr = `${viewYear}-${mm}-${dd}`;
                const dayEntries = entriesByDate.get(dateStr) ?? [];
                const isSelected = selectedDate === dateStr;
                const isToday = dateStr === todayStr;

                // Distinct kinds logged on this day (in consistent order)
                const distinctKinds = (['checkin', 'refill', 'pumpout', 'maintenance'] as LogEntryKind[]).filter(
                  (k) => dayEntries.some((e) => e.kind === k)
                );

                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => setSelectedDate(dateStr)}
                    className={`h-11 sm:h-12 rounded-xl flex flex-col items-center justify-center gap-1 transition-all relative cursor-pointer border ${
                      isSelected
                        ? 'bg-gradient-to-br from-[#d48b32] to-[#b87322] text-[#05080e] border-amber-300/60 font-black shadow-sm'
                        : isToday
                        ? 'bg-[var(--subcard-bg)] border-amber-500/60 text-amber-600 dark:text-amber-400 font-black'
                        : dayEntries.length > 0
                        ? 'bg-[var(--subcard-bg)]/70 border-[var(--subcard-border)] text-[var(--foreground)] font-bold hover:border-amber-500/50'
                        : 'border-transparent text-[var(--text-muted)] hover:bg-[var(--subcard-bg)]/50 font-medium'
                    }`}
                  >
                    <span className="text-xs sm:text-sm leading-none">{day}</span>
                    {distinctKinds.length > 0 && (
                      <div className="flex items-center gap-0.5 h-1.5">
                        {distinctKinds.map((kind) => (
                          <span
                            key={kind}
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSelected ? 'bg-[#05080e]' : KIND_DOT_COLORS[kind]
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="pt-2.5 border-t border-[var(--card-border)] flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] font-bold text-[var(--text-muted)]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Check-out
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Refill
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-sky-500" />
                Pump-out
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                Maintenance
              </span>
            </div>
          </div>

          {/* Selected Date Entries */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[var(--foreground)] flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-500" />
                <span>{formatTurkishDate(selectedDate)}</span>
              </h4>
              <span className="text-xs font-bold text-[var(--text-muted)]">
                {selectedDayEntries.length}{' '}
                {selectedDayEntries.length === 1 ? 'entry' : 'entries'}
              </span>
            </div>

            {selectedDayEntries.length === 0 ? (
              <div className="p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] text-center text-[var(--text-muted)] text-xs sm:text-sm font-medium shadow-xl">
                No log entries recorded on {formatTurkishDate(selectedDate)}.
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDayEntries.map((entry) => renderEntryCard(entry))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
