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
  Pencil,
  CheckCircle2,
} from 'lucide-react';
import { LogEntry, LogEntryKind } from '@/lib/types';
import { formatTurkishDate, formatOwnerName } from '@/lib/calculations';

interface HistoryTabProps {
  entries: LogEntry[];
  onViewReceipt: (path: string) => void;
  onEditEntry: (entry: LogEntry) => void;
}

export function HistoryTab({
  entries,
  onViewReceipt,
  onEditEntry,
}: HistoryTabProps) {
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
          <span className="inline-flex items-center gap-1.5 text-xs font-black px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/40">
            <Compass className="w-3.5 h-3.5" /> Check-in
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

  return (
    <div className="space-y-4 pb-20">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/15 text-amber-500 border border-amber-500/30">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[var(--foreground)] tracking-tight">
              Boat Log History
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5 font-medium">
              Click any entry to edit or correct values
            </p>
          </div>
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

              {/* 1. CHECK-IN */}
              {entry.kind === 'checkin' && (
                <div className="grid grid-cols-3 divide-x divide-[var(--card-border)] rounded-xl bg-[var(--subcard-bg)] dark:bg-black/25 border border-[var(--subcard-border)] overflow-hidden">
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

                  {/* Sanitation */}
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
                </div>
              )}

              {/* 2. REFILL */}
              {entry.kind === 'refill' && (
                <div className={`grid ${entry.cost ? 'grid-cols-3' : 'grid-cols-2'} divide-x divide-[var(--card-border)] rounded-xl bg-[var(--subcard-bg)] dark:bg-black/25 border border-[var(--subcard-border)] overflow-hidden`}>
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
                      <p className="text-xs text-[var(--text-muted)] font-medium">
                        Emptied in port
                      </p>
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
          ))}
        </div>
      )}
    </div>
  );
}
