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
import { formatTurkishDate } from '@/lib/calculations';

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
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-800/60">
            <Compass className="w-3 h-3" /> Check in
          </span>
        );
      case 'refill':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-950/60 text-amber-400 border border-amber-800/60">
            <Fuel className="w-3 h-3" /> Refill
          </span>
        );
      case 'pumpout':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-950/60 text-blue-400 border border-blue-800/60">
            <Waves className="w-3 h-3" /> Pump-out
          </span>
        );
      case 'maintenance':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-950/60 text-indigo-400 border border-indigo-800/60">
            <Wrench className="w-3 h-3" /> Maintenance
          </span>
        );
    }
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <span>Boat Log History</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Chronological record of departures, refills, pump-outs and service
        </p>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <span className="text-slate-400 flex items-center gap-1 pr-1 font-semibold text-[11px] uppercase tracking-wider shrink-0">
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
            className={`min-h-[38px] px-3 py-1.5 rounded-xl font-semibold transition-all shrink-0 border text-xs sm:text-sm ${
              filterKind === tab.id
                ? 'bg-[#222c3d] text-slate-100 border-[#2e3b50] shadow-sm'
                : 'bg-[#151b26] text-slate-400 border-[#232d3d] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Entries List */}
      {filteredEntries.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[#151b26] border border-[#232d3d] text-center text-slate-400 text-sm">
          No records match the selected filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredEntries.map((entry) => (
            <div
              key={entry.id}
              className="rounded-2xl bg-[#151b26] border border-[#232d3d] p-4 shadow-md space-y-2.5 transition-colors hover:border-slate-700"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {getKindBadge(entry.kind)}
                  <div className="flex items-center text-xs font-semibold text-slate-300 gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{formatTurkishDate(entry.event_date)}</span>
                  </div>
                </div>

                {entry.receipt_path && (
                  <button
                    type="button"
                    onClick={() => onViewReceipt(entry.receipt_path!)}
                    className="min-h-[44px] px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-xs font-semibold text-amber-400 flex items-center gap-1 border border-slate-700/60"
                    aria-label="View receipt photo"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Receipt</span>
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                  </button>
                )}
              </div>

              {/* Specific Content by Kind */}
              {entry.kind === 'checkin' && (
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="p-2 rounded-xl bg-[#090D1A] border border-slate-800/80">
                    <span className="block text-[10px] uppercase font-bold text-slate-400">
                      Engine
                    </span>
                    <span className="text-sm font-mono font-bold text-white">
                      {entry.engine_hours?.toFixed(1)} h
                    </span>
                  </div>

                  <div className="p-2 rounded-xl bg-[#090D1A] border border-slate-800/80">
                    <span className="block text-[10px] uppercase font-bold text-slate-400">
                      Fuel Left
                    </span>
                    <span className="text-sm font-mono font-bold text-white">
                      {entry.fuel_left_liters?.toFixed(1)} L
                    </span>
                  </div>

                  <div className="p-2 rounded-xl bg-[#090D1A] border border-slate-800/80">
                    <span className="block text-[10px] uppercase font-bold text-slate-400">
                      Tank
                    </span>
                    <span className="text-xs font-bold text-amber-300 capitalize">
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
                  <div className="p-2 rounded-xl bg-[#090D1A] border border-slate-800/80">
                    <span className="block text-[10px] uppercase font-bold text-slate-400">
                      Added
                    </span>
                    <span className="text-sm font-mono font-bold text-amber-400">
                      +{entry.fuel_added_liters?.toFixed(1)} L
                    </span>
                  </div>

                  <div className="p-2 rounded-xl bg-[#090D1A] border border-slate-800/80">
                    <span className="block text-[10px] uppercase font-bold text-slate-400">
                      Total Left
                    </span>
                    <span className="text-sm font-mono font-bold text-white">
                      {entry.fuel_left_liters?.toFixed(1)} L
                    </span>
                  </div>
                </div>
              )}

              {entry.kind === 'pumpout' && (
                <div className="p-2.5 rounded-xl bg-[#090D1A] border border-slate-800/80 text-xs text-blue-300">
                  Full waste tank pump-out completed. 20-day interval reset.
                </div>
              )}

              {entry.kind === 'maintenance' && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs font-bold text-white">
                    <span>{entry.job_name || 'Maintenance Task'}</span>
                    {entry.engine_hours !== null && (
                      <span className="font-mono text-slate-400">
                        {entry.engine_hours.toFixed(1)} h
                      </span>
                    )}
                  </div>

                  {entry.items && entry.items.length > 0 && (
                    <ul className="text-xs text-slate-300 space-y-1 pl-1 border-l-2 border-slate-800">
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
              <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1.5">
                  <User className="w-3 h-3 text-slate-500" />
                  <span>Logged by:</span>
                  <strong className="text-slate-300">
                    {entry.author_name || entry.author_email || 'Co-owner'}
                  </strong>
                </span>

                <span title="Actual recorded timestamp">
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
