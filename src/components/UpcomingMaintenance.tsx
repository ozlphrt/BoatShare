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
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-md bg-amber-950/60 text-amber-400 border border-amber-800/40">
            <Wrench className="w-3.5 h-3.5" />
          </div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Upcoming Maintenance
          </h3>
        </div>
        <button
          type="button"
          onClick={onNavigateToMaintenanceTab}
          className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors min-h-[32px] px-1"
        >
          <span>All Schedules</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {jobs.length === 0 ? (
        <div className="w-full rounded-2xl bg-[#151b26] border border-[#232d3d] p-5 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#1c2433] border border-slate-700/50 flex items-center justify-center text-slate-400">
              <Wrench className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-200">No active schedules</p>
              <p className="text-xs text-slate-400">Track engine and calendar service</p>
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
                  className="w-full rounded-2xl bg-[#151b26] border border-[#232d3d] shadow-md overflow-hidden relative group"
                >
                  <div className="p-4 sm:p-4.5 flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/60 shrink-0">
                          {isHours ? `${job.schedule.interval_value}h` : `${job.schedule.interval_value}mo`}
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-white truncate">
                          {job.schedule.name}
                        </h4>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        {/* Target info */}
                        <span className="text-slate-400 flex items-center gap-1">
                          {isHours ? <Gauge className="w-3.5 h-3.5 text-slate-500" /> : <Clock className="w-3.5 h-3.5 text-slate-500" />}
                          <span>Target:</span>
                          <strong className="text-slate-200">
                            {isHours ? `${job.targetReading?.toFixed(1)} h` : formatTurkishDate(job.targetDate)}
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
                      className="shrink-0 min-h-[44px] px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-amber-500/20 hover:border-amber-500/50 border border-slate-700 text-xs font-bold text-slate-200 hover:text-amber-300 active:scale-[0.97] transition-all flex items-center gap-1.5 shadow-sm"
                      aria-label={`Log completion for ${job.schedule.name}`}
                    >
                      <CheckCircle2 className="w-4 h-4 text-amber-400" />
                      <span className="hidden xs:inline">Log</span>
                    </button>
                  </div>

                  {/* Horizontal progress bar along bottom */}
                  <div className="w-full h-1.5 bg-slate-900 overflow-hidden">
                    <div
                      className="h-full transition-all duration-500 ease-out"
                      style={{
                        width: `${job.progressPercent}%`,
                        backgroundColor: job.color.hex,
                        boxShadow: `0 0 8px ${job.color.hex}60`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
      )}
        </div>
      );
}
