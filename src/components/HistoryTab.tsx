'use client';

import React, { useState } from 'react';
import {
  Compass,
  Fuel,
  Waves,
  Wrench,
  Calendar,
  Image as ImageIcon,
  ExternalLink,
  User,
  Filter,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { LogEntry, LogEntryKind } from '@/lib/types';
import { formatTurkishDate, formatOwnerName } from '@/lib/calculations';

interface HistoryTabProps {
  entries: LogEntry[];
  onViewReceipt: (path: string) => void;
}

export function HistoryTab({ entries, onViewReceipt }: HistoryTabProps) {
  const [filterKind, setFilterKind] = useState<LogEntryKind | 'all'>('all');

  // Filter entries
  const filteredEntries = entries.filter((entry) => {
    if (filterKind === 'all') return true;
    return entry.kind === filterKind;
  });

  const getKindBadge = (kind: LogEntryKind) => {
    switch (kind) {
      case 'checkin':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
            <Compass className="w-3.5 h-3.5" /> Check in
          </span>
        );
      case 'refill':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
            <Fuel className="w-3.5 h-3.5" /> Refill
          </span>
        );
      case 'pumpout':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30">
            <Waves className="w-3.5 h-3.5" /> Pump-out
          </span>
        );
      case 'maintenance':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30">
            <Wrench className="w-3.5 h-3.5" /> Maintenance
          </span>
        );
    }
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Title */}
      <div className="flex items-center gap-2.5">
        <div className="p-2 rounded-xl bg-amber-500/15 text-amber-500 border border-amber-500/30">
          <Clock className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-[var(--foreground)] tracking-tight">
            Boat Log History
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5 font-medium">
            Chronological record of departures, refills, pump-outs and service
          </p>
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
            { id: 'checkin', label: 'Check-in' },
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

      {/* Entries List */}
      {filteredEntries.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] text-center text-[var(--text-muted)] text-sm shadow-xl">
          No records match the selected filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredEntries.map((entry) => (
            <div
              key={entry.id}
              className="w-full rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] shadow-xl relative overflow-hidden backdrop-blur-md transition-all duration-200"
            >
              <div className="flex items-stretch justify-between">
                {/* Left Section: Details */}
                <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between space-y-3 min-w-0">
                  {/* Header: Kind Badge & Date */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {getKindBadge(entry.kind)}
                    <div className="flex items-center text-xs font-bold text-[var(--text-muted)] gap-1">
                      <Calendar className="w-3.5 h-3.5 text-amber-500" />
                      <span className="text-[var(--foreground)]">{formatTurkishDate(entry.event_date)}</span>
                    </div>
                  </div>

                  {/* Body Content by Kind */}
                  {entry.kind === 'checkin' && (
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--card-border)]">
                        <span className="block text-[10px] uppercase font-bold text-[var(--text-muted)]">
                          Engine
                        </span>
                        <span className="text-sm sm:text-base font-mono font-bold text-[var(--foreground)]">
                          {entry.engine_hours?.toFixed(1)} h
                        </span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--card-border)]">
                        <span className="block text-[10px] uppercase font-bold text-[var(--text-muted)]">
                          Fuel Left
                        </span>
                        <span className="text-sm sm:text-base font-mono font-bold text-[var(--foreground)]">
                          {entry.fuel_left_liters?.toFixed(1)} L
                        </span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--card-border)]">
                        <span className="block text-[10px] uppercase font-bold text-[var(--text-muted)]">
                          Tank
                        </span>
                        <span
                          className={`text-xs sm:text-sm font-bold capitalize ${
                            entry.tank_status === 'needed'
                              ? 'text-rose-500'
                              : entry.tank_status === 'soon'
                              ? 'text-amber-500'
                              : 'text-emerald-500'
                          }`}
                        >
                          {entry.tank_status === 'needed'
                            ? 'Pump needed'
                            : entry.tank_status === 'soon'
                            ? 'Pump soon'
                            : 'OK'}
                        </span>
                      </div>
                    </div>
                  )}

                  {entry.kind === 'refill' && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--card-border)]">
                        <span className="block text-[10px] uppercase font-bold text-[var(--text-muted)]">
                          Added
                        </span>
                        <span className="text-sm sm:text-base font-mono font-bold text-emerald-500">
                          +{entry.fuel_added_liters?.toFixed(1)} L
                        </span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--card-border)]">
                        <span className="block text-[10px] uppercase font-bold text-[var(--text-muted)]">
                          Total Left
                        </span>
                        <span className="text-sm sm:text-base font-mono font-bold text-[var(--foreground)]">
                          {entry.fuel_left_liters?.toFixed(1)} L
                        </span>
                      </div>
                    </div>
                  )}

                  {entry.kind === 'pumpout' && (
                    <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--card-border)] text-xs sm:text-sm text-[var(--foreground)]">
                      Full waste tank pump-out completed. 20-day interval reset.
                    </div>
                  )}

                  {entry.kind === 'maintenance' && (
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[var(--foreground)]">
                        <span>{entry.job_name || 'Maintenance Task'}</span>
                        {entry.engine_hours !== null && (
                          <span className="font-mono text-[var(--text-muted)]">
                            {entry.engine_hours.toFixed(1)} h
                          </span>
                        )}
                      </div>

                      {entry.items && entry.items.length > 0 && (
                        <ul className="text-xs text-[var(--foreground)] space-y-1 pl-1 border-l-2 border-amber-500/40">
                          {entry.items.map((it) => (
                            <li key={it.id} className="pl-2">
                              {it.description}
                            </li>
                          ))}
                        </ul>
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

                {/* Right Shaded Bay: Hero stat / Cost / Receipt */}
                <div className="w-[115px] sm:w-[135px] shrink-0 p-4 sm:p-5 flex flex-col items-end justify-center bg-black/5 dark:bg-black/25 border-l border-[var(--card-border)]">
                  {entry.cost ? (
                    <>
                      <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-amber-500 leading-none">
                        ₺{Number(entry.cost).toLocaleString('tr-TR')}
                      </span>
                      <span className="text-[10px] sm:text-xs font-bold uppercase text-[var(--text-muted)] tracking-wider mt-1 text-right">
                        COST
                      </span>
                    </>
                  ) : entry.kind === 'checkin' ? (
                    <>
                      <span className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-[var(--foreground)] leading-none">
                        {entry.engine_hours !== null ? Math.round(entry.engine_hours) : '—'}
                      </span>
                      <span className="text-[10px] sm:text-xs font-bold uppercase text-[var(--text-muted)] tracking-wider mt-1 text-right">
                        HOURS
                      </span>
                    </>
                  ) : entry.kind === 'pumpout' ? (
                    <>
                      <span className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-emerald-500 leading-none">
                        OK
                      </span>
                      <span className="text-[10px] sm:text-xs font-bold uppercase text-[var(--text-muted)] tracking-wider mt-1 text-right">
                        CLEARED
                      </span>
                    </>
                  ) : entry.kind === 'refill' ? (
                    <>
                      <span className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-emerald-500 leading-none">
                        +{entry.fuel_added_liters ? Math.round(entry.fuel_added_liters) : '—'}
                      </span>
                      <span className="text-[10px] sm:text-xs font-bold uppercase text-[var(--text-muted)] tracking-wider mt-1 text-right">
                        LITERS
                      </span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                      <span className="text-[10px] sm:text-xs font-bold uppercase text-[var(--text-muted)] tracking-wider mt-1 text-right">
                        DONE
                      </span>
                    </>
                  )}

                  {entry.receipt_path && (
                    <button
                      type="button"
                      onClick={() => onViewReceipt(entry.receipt_path!)}
                      className="mt-2.5 px-2.5 py-1 rounded-lg bg-black/10 dark:bg-white/10 hover:bg-amber-500/20 text-[11px] font-bold text-amber-500 flex items-center gap-1 border border-amber-500/30 cursor-pointer transition-colors"
                      aria-label="View receipt photo"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Receipt</span>
                      <ExternalLink className="w-3 h-3 text-[var(--text-muted)]" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
