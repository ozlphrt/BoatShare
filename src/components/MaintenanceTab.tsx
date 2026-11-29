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
import { formatTurkishDate, getTodayTurkey, formatOwnerName } from '@/lib/calculations';
import { DatePicker } from './DatePicker';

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
          <h2 className="text-xl sm:text-2xl font-black text-[var(--foreground)] flex items-center gap-2">
            <Wrench className="w-5 h-5 text-amber-500" />
            Maintenance & Schedules
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
            Track engine intervals, calendar service, and completion logs
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddSchedule((prev) => !prev)}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#d48b32] to-[#b87322] hover:from-[#e0973a] hover:to-[#c67e27] text-[#05080e] font-black text-xs sm:text-sm flex items-center gap-1.5 transition-all shadow-md active:scale-[0.98] cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>New Schedule</span>
        </button>
      </div>

      {/* Add Schedule Form */}
      {showAddSchedule && (
        <form
          onSubmit={handleCreateSubmit}
          className="rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] p-5 sm:p-6 shadow-xl space-y-4 animate-fade-in text-[var(--foreground)]"
        >
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-amber-500 flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add Recurring Maintenance Schedule
            </h3>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs sm:text-sm flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[var(--foreground)] mb-1.5">
                Schedule Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Engine Oil & Filter Change"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-13 px-4 rounded-xl bg-[var(--input-bg)] border-2 border-[var(--input-border)] text-[var(--foreground)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-amber-500 text-sm sm:text-base font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[var(--foreground)] mb-1.5">
                  Interval Type
                </label>
                <select
                  value={intervalType}
                  onChange={(e) => {
                    const type = e.target.value as 'hours' | 'months';
                    setIntervalType(type);
                    setIntervalValue(type === 'hours' ? '100' : '12');
                  }}
                  className="w-full h-13 px-4 rounded-xl bg-[var(--input-bg)] border-2 border-[var(--input-border)] text-[var(--foreground)] focus:outline-none focus:border-amber-500 text-sm sm:text-base font-semibold"
                >
                  <option value="hours">Engine Hours</option>
                  <option value="months">Calendar Months</option>
                </select>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[var(--foreground)] mb-1.5">
                  Interval Value
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={intervalValue}
                  onChange={(e) => setIntervalValue(e.target.value)}
                  className="w-full h-13 px-4 rounded-xl bg-[var(--input-bg)] border-2 border-[var(--input-border)] text-[var(--foreground)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-amber-500 text-sm sm:text-base font-mono font-bold"
                />
              </div>
            </div>

            {/* Initial service reference */}
            {intervalType === 'hours' ? (
              <div>
                <label className="block text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[var(--foreground)] mb-1.5 flex items-center gap-1.5">
                  <Gauge className="w-4 h-4 text-amber-500" />
                  Initial / Last Service Meter Reading (Hours)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  required
                  value={initialReading}
                  onChange={(e) => setInitialReading(e.target.value)}
                  className="w-full h-13 px-4 rounded-xl bg-[var(--input-bg)] border-2 border-[var(--input-border)] text-[var(--foreground)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-amber-500 text-sm sm:text-base font-mono font-bold"
                />
                <p className="text-xs text-[var(--text-muted)] mt-1.5">
                  The schedule target will start from this baseline reading.
                </p>
              </div>
            ) : (
              <div>
                <label className="block text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[var(--foreground)] mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-amber-500" />
                  Initial / Last Service Date
                </label>
                <DatePicker
                  value={initialDate}
                  onChange={setInitialDate}
                  required
                />
                <p className="text-xs text-[var(--text-muted)] mt-1.5">
                  The next due date will be calculated by adding the interval months.
                </p>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddSchedule(false)}
                className="flex-1 min-h-[44px] rounded-xl bg-[var(--subcard-bg)] border border-[var(--card-border)] hover:bg-[var(--surface-card-hover)] text-[var(--foreground)] font-bold text-xs sm:text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 min-h-[44px] rounded-xl bg-gradient-to-r from-[#d48b32] to-[#b87322] hover:from-[#e0973a] hover:to-[#c67e27] text-[#05080e] font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98] cursor-pointer"
              >
                {isSubmitting ? (
                  <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#05080e] stroke-[2.5]" />
                    <span>Save Schedule</span>
                  </>
                )}
              </button>
            </div>
        </form>
      )}

      {/* Active Schedules List */}
      <section className="space-y-3">
        <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[var(--text-muted)] px-1">
          Active Schedules ({upcomingJobs.length})
        </h3>

        {upcomingJobs.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] text-center text-[var(--text-muted)]">
            <p className="text-sm font-semibold text-[var(--foreground)]">No schedules created yet</p>
            <p className="text-xs text-[var(--text-muted)] mt-1">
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
                  className="rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] p-4 sm:p-5 shadow-md flex flex-col justify-between gap-3 relative overflow-hidden transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-black/15 dark:bg-white/10 text-[var(--foreground)] border border-slate-700/40">
                          {isHours ? `${job.schedule.interval_value} hrs` : `${job.schedule.interval_value} mo`}
                        </span>
                        <h4 className="text-base font-bold text-[var(--foreground)]">
                          {job.schedule.name}
                        </h4>
                      </div>

                      <div className="mt-2 text-sm text-[var(--text-muted)] space-y-1">
                        <div className="flex items-center gap-2">
                          <span>Target:</span>
                          <strong className="text-[var(--foreground)] font-bold">
                            {isHours
                              ? `${Math.round(job.targetReading ?? 0)} h`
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
                        <div className="text-xs text-[var(--text-muted)]">
                          Last completed:{' '}
                          {isHours
                            ? `${Math.round(job.lastReading ?? 0)} h`
                            : formatTurkishDate(job.lastDate)}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenUpdateWithJob(job)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#d48b32] to-[#b87322] hover:from-[#e0973a] hover:to-[#c67e27] text-[#05080e] font-black text-xs sm:text-sm flex items-center gap-1.5 transition-all shadow-md active:scale-[0.98] cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#05080e] stroke-[2.5]" />
                      <span>Log Done</span>
                    </button>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-1.5 bg-black/20 dark:bg-black/50 rounded-full overflow-hidden">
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
        <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[var(--text-muted)] px-1">
          Completed Maintenance Logs ({completedMaintenance.length})
        </h3>

        {completedMaintenance.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] text-center text-[var(--text-muted)] text-xs">
            No completed maintenance records logged yet.
          </div>
        ) : (
          <div className="space-y-3">
            {completedMaintenance.map((entry) => (
              <div
                key={entry.id}
                className="rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] p-4 sm:p-5 shadow-md space-y-2.5 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-base sm:text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      {entry.job_name || 'Maintenance Service'}
                    </h4>
                    <div className="mt-1.5 flex items-center gap-2 text-xs sm:text-sm text-[var(--text-muted)] font-medium">
                      <span>{formatTurkishDate(entry.event_date)}</span>
                      {entry.engine_hours !== null && (
                        <>
                          <span>•</span>
                          <span className="font-mono font-bold text-[var(--foreground)]">{Math.round(entry.engine_hours)} h</span>
                        </>
                      )}
                      <span>•</span>
                      <span className="font-semibold text-[var(--foreground)]">{formatOwnerName(entry.author_name)}</span>
                    </div>
                  </div>

                  {/* Receipt Photo button */}
                  {entry.receipt_path && (
                    <button
                      type="button"
                      onClick={() => onViewReceipt(entry.receipt_path!)}
                      className="min-h-[44px] px-3.5 py-1.5 rounded-lg bg-[var(--subcard-bg)] hover:bg-[var(--surface-card-hover)] text-xs sm:text-sm font-bold text-amber-500 flex items-center gap-1.5 border border-[var(--card-border)] cursor-pointer"
                      aria-label="View receipt photo"
                    >
                      <ImageIcon className="w-4 h-4" />
                      <span>Receipt</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    </button>
                  )}
                </div>

                {/* Itemized Work Items */}
                {entry.items && entry.items.length > 0 && (
                  <div className="pt-2.5 border-t border-[var(--card-border)]">
                    <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                      Work performed:
                    </p>
                    <ul className="space-y-1.5">
                      {entry.items.map((item) => (
                        <li
                          key={item.id}
                          className="text-xs sm:text-sm text-[var(--foreground)] flex items-start gap-2"
                        >
                          <span className="text-amber-500 font-bold">•</span>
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
