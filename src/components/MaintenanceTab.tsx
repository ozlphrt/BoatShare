'use client';

import React, { useState } from 'react';
import {
  Wrench,
  Plus,
  Calendar,
  Gauge,
  CheckCircle2,
  Clock,
  FileText,
  Image as ImageIcon,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { MaintenanceSchedule, LogEntry, UpcomingMaintenanceJob } from '@/lib/types';
import { formatTurkishDate, getTodayTurkey } from '@/lib/calculations';

interface MaintenanceTabProps {
  schedules: MaintenanceSchedule[];
  completedMaintenance: LogEntry[];
  upcomingJobs: UpcomingMaintenanceJob[];
  currentEngineHours: number | null;
  onOpenUpdateWithJob: (job: UpcomingMaintenanceJob) => void;
  onCreateSchedule: (data: {
    name: string;
    intervalType: 'hours' | 'months';
    intervalValue: number;
    initialReading?: number;
    initialDate?: string;
  }) => Promise<void>;
  onViewReceipt: (path: string) => void;
}

export function MaintenanceTab({
  schedules,
  completedMaintenance,
  upcomingJobs,
  currentEngineHours,
  onOpenUpdateWithJob,
  onCreateSchedule,
  onViewReceipt,
}: MaintenanceTabProps) {
  const [showAddSchedule, setShowAddSchedule] = useState(false);
  const [name, setName] = useState('');
  const [intervalType, setIntervalType] = useState<'hours' | 'months'>('hours');
  const [intervalValue, setIntervalValue] = useState<string>('100');
  const [initialReading, setInitialReading] = useState<string>(
    currentEngineHours !== null ? currentEngineHours.toString() : '0'
  );
  const [initialDate, setInitialDate] = useState<string>(getTodayTurkey());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const val = parseFloat(intervalValue);
    if (!name.trim()) {
      setErrorMsg('Please enter a schedule name.');
      return;
    }
    if (isNaN(val) || val <= 0) {
      setErrorMsg('Please enter a valid interval value (> 0).');
      return;
    }

    let parsedInitialReading: number | undefined;
    if (intervalType === 'hours') {
      parsedInitialReading = parseFloat(initialReading);
      if (isNaN(parsedInitialReading) || parsedInitialReading < 0) {
        setErrorMsg('Please enter a valid initial engine reading (>= 0).');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      await onCreateSchedule({
        name: name.trim(),
        intervalType,
        intervalValue: val,
        initialReading: parsedInitialReading,
        initialDate: intervalType === 'months' ? initialDate : undefined,
      });
      setShowAddSchedule(false);
      setName('');
      setIntervalValue('100');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to create schedule');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Wrench className="w-5 h-5 text-amber-400" />
            Maintenance & Schedules
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Track engine intervals, calendar service, and completion logs
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddSchedule((prev) => !prev)}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#b87c3a] hover:bg-[#a66f33] text-[#0d121c] font-semibold text-xs flex items-center gap-1.5 transition-all shadow-sm"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Schedule</span>
        </button>
      </div>

      {/* Add Schedule Form */}
      {showAddSchedule && (
        <form
          onSubmit={handleCreateSubmit}
          className="rounded-2xl bg-[#151b26] border border-[#232d3d] p-5 shadow-xl space-y-4 animate-fade-in"
        >
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#c4863e] flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add Recurring Maintenance Schedule
            </h3>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Schedule Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Engine Oil & Filter Change"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Interval Type
                </label>
                <select
                  value={intervalType}
                  onChange={(e) => {
                    const type = e.target.value as 'hours' | 'months';
                    setIntervalType(type);
                    setIntervalValue(type === 'hours' ? '100' : '12');
                  }}
                  className="w-full h-11 px-3 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                >
                  <option value="hours">Engine Hours</option>
                  <option value="months">Calendar Months</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Interval Value
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={intervalValue}
                  onChange={(e) => setIntervalValue(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm font-mono"
                />
              </div>
            </div>

            {/* Initial service reference */}
            {intervalType === 'hours' ? (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-amber-400" />
                  Initial / Last Service Meter Reading (Hours)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  required
                  value={initialReading}
                  onChange={(e) => setInitialReading(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm font-mono"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  The schedule target will start from this baseline reading.
                </p>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  Initial / Last Service Date
                </label>
                <input
                  type="date"
                  required
                  value={initialDate}
                  onChange={(e) => setInitialDate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  The next due date will be calculated by adding the interval months.
                </p>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddSchedule(false)}
                className="flex-1 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 min-h-[44px] rounded-xl bg-[#b87c3a] hover:bg-[#a66f33] text-[#0d121c] font-semibold text-xs flex items-center justify-center gap-1.5"
              >
                {isSubmitting ? (
                  <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Save Schedule</span>
                  </>
                )}
              </button>
            </div>
        </form>
      )}

      {/* Active Schedules List */}
      <section className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
          Active Schedules ({upcomingJobs.length})
        </h3>

        {upcomingJobs.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[#0F172E] border border-slate-800 text-center text-slate-400">
            <p className="text-sm font-semibold text-slate-300">No schedules created yet</p>
            <p className="text-xs text-slate-400 mt-1">
              Add schedules like oil changes or anode checks to keep track of maintenance.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingJobs.map((job) => {
              const isHours = job.schedule.interval_type === 'hours';
              return (
                <div
                  key={job.schedule.id}
                  className="rounded-2xl bg-[#0F172E] border border-slate-800 p-4 shadow-md flex flex-col justify-between gap-3 relative overflow-hidden"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                          {isHours ? `${job.schedule.interval_value} hrs` : `${job.schedule.interval_value} mo`}
                        </span>
                        <h4 className="text-base font-bold text-white">
                          {job.schedule.name}
                        </h4>
                      </div>

                      <div className="mt-2 text-xs text-slate-400 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span>Target:</span>
                          <strong className="text-slate-200">
                            {isHours
                              ? `${job.targetReading?.toFixed(1)} h`
                              : formatTurkishDate(job.targetDate)}
                          </strong>
                          <span>•</span>
                          <span
                            className="font-bold"
                            style={{ color: job.color.hex }}
                          >
                            {job.statusText}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Last completed:{' '}
                          {isHours
                            ? `${job.lastReading?.toFixed(1)} h`
                            : formatTurkishDate(job.lastDate)}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenUpdateWithJob(job)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-amber-500/20 hover:border-amber-500/50 border border-slate-700 text-xs font-bold text-slate-200 hover:text-amber-300 flex items-center gap-1.5 transition-all shadow-sm"
                    >
                      <CheckCircle2 className="w-4 h-4 text-amber-400" />
                      <span>Log Done</span>
                    </button>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${job.progressPercent}%`,
                        backgroundColor: job.color.hex,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Completed Maintenance History Section */}
      <section className="space-y-3 pt-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
          Completed Maintenance Logs ({completedMaintenance.length})
        </h3>

        {completedMaintenance.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[#0F172E] border border-slate-800 text-center text-slate-400 text-xs">
            No completed maintenance records logged yet.
          </div>
        ) : (
          <div className="space-y-3">
            {completedMaintenance.map((entry) => (
              <div
                key={entry.id}
                className="rounded-2xl bg-[#0F172E] border border-slate-800 p-4 shadow-md space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#11875D]" />
                      {entry.job_name || 'Maintenance Service'}
                    </h4>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                      <span>{formatTurkishDate(entry.event_date)}</span>
                      {entry.engine_hours !== null && (
                        <>
                          <span>•</span>
                          <span>{entry.engine_hours.toFixed(1)} h</span>
                        </>
                      )}
                      <span>•</span>
                      <span className="text-slate-400">{entry.author_name || 'Co-owner'}</span>
                    </div>
                  </div>

                  {/* Receipt Photo button */}
                  {entry.receipt_path && (
                    <button
                      type="button"
                      onClick={() => onViewReceipt(entry.receipt_path!)}
                      className="min-h-[44px] px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-xs font-semibold text-amber-400 flex items-center gap-1.5 border border-slate-700/60"
                      aria-label="View receipt photo"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Receipt</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </button>
                  )}
                </div>

                {/* Itemized Work Items */}
                {entry.items && entry.items.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/80">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                      <FileText className="w-3 h-3 text-slate-500" />
                      Work performed:
                    </p>
                    <ul className="space-y-1">
                      {entry.items.map((item) => (
                        <li
                          key={item.id}
                          className="text-xs text-slate-300 flex items-start gap-1.5"
                        >
                          <span className="text-amber-400 font-bold">•</span>
                          <span>{item.description}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
