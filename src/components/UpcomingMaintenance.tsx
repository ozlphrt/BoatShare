'use client';

import React from 'react';
import { Wrench, CheckCircle2, Clock, Gauge, ArrowRight } from 'lucide-react';
import { UpcomingMaintenanceJob } from '@/lib/types';
import { formatTurkishDate } from '@/lib/calculations';

interface UpcomingMaintenanceProps {
  jobs: UpcomingMaintenanceJob[];
  onLogCompletion: (job: UpcomingMaintenanceJob) => void;
  onNavigateToMaintenanceTab: () => void;
}

export function UpcomingMaintenance({
  jobs,
  onLogCompletion,
  onNavigateToMaintenanceTab,
}: UpcomingMaintenanceProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-amber-500/15 text-amber-500 border border-amber-500/40">
            <Wrench className="w-4 h-4" />
          </div>
          <h3 className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-[var(--foreground)]">
            Upcoming Maintenance
          </h3>
        </div>
        <button
          type="button"
          onClick={onNavigateToMaintenanceTab}
          className="text-xs font-bold text-amber-500 hover:text-amber-400 flex items-center gap-1 transition-colors min-h-[32px] px-1"
        >
          <span>All Schedules</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {jobs.length === 0 ? (
        <div className="w-full rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] p-5 flex items-center justify-between shadow-xl shadow-black/30">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-black/15 dark:bg-white/5 border border-slate-700/40 flex items-center justify-center text-[var(--text-muted)]">
              <Wrench className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">No active schedules</p>
              <p className="text-xs text-[var(--text-muted)]">Track engine and calendar service</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onNavigateToMaintenanceTab}
            className="px-3.5 py-2 rounded-xl bg-[#b87c3a] hover:bg-[#a66f33] text-[#0d121c] font-semibold text-xs shadow-sm transition-all"
          >
            Add Schedule
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => {
            const isHours = job.schedule.interval_type === 'hours';
            return (
              <div
                key={job.schedule.id}
                className="w-full rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] shadow-xl shadow-black/30 overflow-hidden relative group transition-colors duration-200"
              >
                <div className="p-4 sm:p-4.5 flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-black/20 dark:bg-white/10 text-[var(--foreground)] border border-slate-700/40 shrink-0 font-bold">
                        {isHours ? `${job.schedule.interval_value}h` : `${job.schedule.interval_value}mo`}
                      </span>
                      <h4 className="text-sm sm:text-base font-bold text-[var(--foreground)] truncate">
                        {job.schedule.name}
                      </h4>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      {/* Target info */}
                      <span className="text-[var(--text-muted)] flex items-center gap-1 font-medium">
                        {isHours ? <Gauge className="w-3.5 h-3.5 opacity-60" /> : <Clock className="w-3.5 h-3.5 opacity-60" />}
                        <span>Target:</span>
                        <strong className="text-[var(--foreground)]">
                          {isHours ? `${job.targetReading !== null && job.targetReading !== undefined ? Math.round(job.targetReading) : '—'} h` : formatTurkishDate(job.targetDate)}
                        </strong>
                      </span>

                      {/* Remaining status */}
                      <span
                        className="font-bold tracking-tight"
                        style={{ color: job.color.hex }}
                      >
                        {job.statusText}
                      </span>
                    </div>
                  </div>

                  {/* Log completion button */}
                  <button
                    type="button"
                    onClick={() => onLogCompletion(job)}
                    className="shrink-0 min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#d48b32] to-[#b87322] hover:from-[#e0973a] hover:to-[#c67e27] text-[#05080e] text-xs sm:text-sm font-black active:scale-[0.97] transition-all flex items-center gap-1.5 shadow-md shadow-black/20 border border-amber-300/40 cursor-pointer"
                    aria-label={`Log completion for ${job.schedule.name}`}
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#05080e] stroke-[2.5]" />
                    <span>Done</span>
                  </button>
                </div>

                {/* Full-Bleed Waterline Underglow with Full Spectrum (Dimmed vs Lit) */}
                <div className="w-full h-2 bg-black/40 dark:bg-black/70 overflow-hidden relative">
                  {/* Dimmed full spectrum background track */}
                  <div
                    className="absolute inset-0 opacity-20 dark:opacity-30"
                    style={{
                      background:
                        'linear-gradient(to right, #991b1b 0%, #dc2626 20%, #ea580c 40%, #eab308 60%, #10b981 80%, #059669 100%)',
                    }}
                  />

                  {/* Lit active spectrum up to progressPercent% */}
                  <div
                    className="absolute inset-0 transition-all duration-700 ease-out"
                    style={{
                      background:
                        'linear-gradient(to right, #991b1b 0%, #dc2626 20%, #ea580c 40%, #eab308 60%, #10b981 80%, #059669 100%)',
                      clipPath: `inset(0 calc(100% - ${job.progressPercent}%) 0 0)`,
                    }}
                  />

                  {/* Ambient neon underglow projected from the lit section */}
                  <div
                    className="absolute inset-y-0 left-0 transition-all duration-700 ease-out pointer-events-none"
                    style={{
                      width: `${job.progressPercent}%`,
                      boxShadow: `0 -2px 10px ${job.color.hex}90, 0 2px 12px ${job.color.hex}70`,
                    }}
                  />

                  {/* Luminous indicator cursor */}
                  {job.progressPercent > 0 && job.progressPercent < 100 && (
                    <div
                      className="absolute top-0 bottom-0 w-1 transition-all duration-700 ease-out z-10"
                      style={{
                        left: `calc(${job.progressPercent}% - 2px)`,
                        backgroundColor: '#ffffff',
                        boxShadow: `0 0 8px 1px ${job.color.hex}, 0 0 16px 2px ${job.color.hex}`,
                      }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
