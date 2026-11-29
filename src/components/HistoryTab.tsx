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
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
            <Compass className="w-3 h-3" /> Check in
          </span>
        );
      case 'refill':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
            <Fuel className="w-3 h-3" /> Refill
          </span>
        );
      case 'pumpout':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30">
            <Waves className="w-3 h-3" /> Pump-out
          </span>
        );
      case 'maintenance':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30">
            <Wrench className="w-3 h-3" /> Maintenance
          </span>
        );
    }
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Title */}
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-[var(--foreground)] flex items-center gap-2">
          <span>Boat Log History</span>
        </h2>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
          Chronological record of departures, refills, pump-outs and service
        </p>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <span className="text-[var(--text-muted)] flex items-center gap-1 pr-1 font-bold text-[11px] uppercase tracking-wider shrink-0">
          <Filter className="w-3 h-3" />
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
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterKind(tab.id)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0 border text-xs sm:text-sm cursor-pointer ${
              filterKind === tab.id
                ? 'bg-[var(--filter-pill-active-bg)] text-[var(--filter-pill-active-text)] border-[var(--card-border-highlight)] shadow-sm'
                : 'bg-[var(--filter-pill-bg)] text-[var(--text-muted)] border-[var(--filter-pill-border)] hover:text-[var(--foreground)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Entries List */}
      {filteredEntries.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] text-center text-[var(--text-muted)] text-sm">
          No records match the selected filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredEntries.map((entry) => (
            <div
              key={entry.id}
              className="rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] p-4 sm:p-5 shadow-md space-y-2.5 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {getKindBadge(entry.kind)}
                  <div className="flex items-center text-xs font-bold text-[var(--foreground)] gap-1">
                    <Calendar className="w-3.5 h-3.5 text-amber-500" />
                    <span>{formatTurkishDate(entry.event_date)}</span>
                  </div>
                </div>

                {entry.receipt_path && (
                  <button
                    type="button"
                    onClick={() => onViewReceipt(entry.receipt_path!)}
                    className="min-h-[44px] px-3 py-1.5 rounded-lg bg-[var(--subcard-bg)] hover:bg-[var(--surface-card-hover)] text-xs font-bold text-amber-500 flex items-center gap-1.5 border border-[var(--card-border)] cursor-pointer"
                    aria-label="View receipt photo"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Receipt</span>
                    <ExternalLink className="w-3 h-3 text-[var(--text-muted)]" />
                  </button>
                )}
              </div>

              {/* Specific Content by Kind */}
              {entry.kind === 'checkin' && (
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="p-2.5 rounded-xl bg-[var(--input-bg)] border border-[var(--input-border)]">
                    <span className="block text-[10px] uppercase font-bold text-[var(--text-muted)]">
                      Engine
                    </span>
                    <span className="text-sm sm:text-base font-mono font-bold text-[var(--foreground)]">
                      {entry.engine_hours?.toFixed(1)} h
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[var(--input-bg)] border border-[var(--input-border)]">
                    <span className="block text-[10px] uppercase font-bold text-[var(--text-muted)]">
                      Fuel Left
                    </span>
                    <span className="text-sm sm:text-base font-mono font-bold text-[var(--foreground)]">
                      {entry.fuel_left_liters?.toFixed(1)} L
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[var(--input-bg)] border border-[var(--input-border)]">
                    <span className="block text-[10px] uppercase font-bold text-[var(--text-muted)]">
                      Tank
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-amber-500 capitalize">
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
                  <div className="p-2.5 rounded-xl bg-[var(--input-bg)] border border-[var(--input-border)]">
                    <span className="block text-[10px] uppercase font-bold text-[var(--text-muted)]">
                      Added
                    </span>
                    <span className="text-sm sm:text-base font-mono font-bold text-emerald-500">
                      +{entry.fuel_added_liters?.toFixed(1)} L
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[var(--input-bg)] border border-[var(--input-border)]">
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
                <div className="p-3 rounded-xl bg-[var(--input-bg)] border border-[var(--input-border)] text-xs sm:text-sm text-[var(--foreground)]">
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
                    <ul className="text-xs text-[var(--foreground)] space-y-1 pl-1 border-l-2 border-[var(--card-border)]">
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
              <div className="pt-2 border-t border-[var(--card-border)] flex items-center justify-between text-xs sm:text-sm text-[var(--text-muted)]">
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-amber-500" />
                  <span>Logged by:</span>
                  <strong className="text-[var(--foreground)] font-bold">
                    {formatOwnerName(entry.author_name || entry.author_email)}
                  </strong>
                </span>

                <span title="Actual recorded timestamp" className="font-mono text-xs">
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
