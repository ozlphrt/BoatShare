'use client';

import React, { useState } from 'react';
import { X, Calendar, Gauge, Fuel, Waves, CheckCircle2, AlertCircle } from 'lucide-react';
import { getTodayTurkey, calculateSanitationStatus, formatTurkishDate, FUEL_CAPACITY_LITERS } from '@/lib/calculations';
import { TankStatus } from '@/lib/types';
import { DatePicker } from './DatePicker';

interface CheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  lastPumpoutDate: string | null;
  latestEngineHours: number | null;
  latestFuelLeft: number | null;
  onSave: (data: {
    eventDate: string;
    engineHours: number;
    fuelLeft: number;
    tankStatus: TankStatus;
  }) => Promise<void>;
}

export function CheckInModal({
  isOpen,
  onClose,
  lastPumpoutDate,
  latestEngineHours,
  latestFuelLeft,
  onSave,
}: CheckInModalProps) {
  const [departureDate, setDepartureDate] = useState(getTodayTurkey());
  const [engineHours, setEngineHours] = useState('');
  const [fuelLeft, setFuelLeft] = useState('');
  const [tankStatus, setTankStatus] = useState<TankStatus>('ok');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const sanitation = calculateSanitationStatus(lastPumpoutDate, tankStatus, departureDate);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const hoursNum = parseFloat(engineHours);
    const fuelNum = parseFloat(fuelLeft);

    if (isNaN(hoursNum) || hoursNum < 0) {
      setErrorMessage('Please enter a valid engine hours reading');
      return;
    }

    if (isNaN(fuelNum) || fuelNum < 0 || fuelNum > FUEL_CAPACITY_LITERS) {
      setErrorMessage(`Fuel left must be between 0 and ${FUEL_CAPACITY_LITERS} liters`);
      return;
    }

    if (latestEngineHours !== null && hoursNum < latestEngineHours) {
      setErrorMessage(
        `Engine hours (${hoursNum}) cannot be lower than the previous reading (${latestEngineHours.toFixed(1)} h)`
      );
      return;
    }

    try {
      setIsSubmitting(true);
      await onSave({
        eventDate: departureDate,
        engineHours: hoursNum,
        fuelLeft: fuelNum,
        tankStatus,
      });
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save check-in';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/60 sm:bg-black/75 sm:backdrop-blur-md sm:flex sm:items-center sm:justify-center sm:p-4 animate-fade-in">
      <div
        className="w-full sm:max-w-xl flex-1 sm:flex-initial flex flex-col bg-[var(--modal-bg)] sm:border sm:border-[var(--modal-border)] sm:rounded-3xl sm:shadow-2xl overflow-hidden text-[var(--foreground)] sm:max-h-[92vh]"
        role="dialog"
        aria-labelledby="checkin-title"
      >
        {/* Sticky Header */}
        <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-[var(--card-border)] bg-[var(--header-bg)] shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
              <h2 id="checkin-title" className="text-xl sm:text-2xl font-black text-[var(--foreground)]">
                Departure Check In
              </h2>
              <span className="text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-500 border border-amber-500/30">
                4 Required
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
              Confirm 4 readings before departure: Date, Hours, Fuel & Tank
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2.5 rounded-xl bg-black/10 dark:bg-white/10 text-[var(--text-muted)] hover:text-[var(--foreground)] transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3.5">
          {errorMessage && (
            <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/40 text-rose-200 text-sm flex items-start gap-2.5 shadow-md">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <span className="font-semibold leading-relaxed">{errorMessage}</span>
            </div>
          )}

          {/* Quick 4-Step Checklist Progress Pill Tracker */}
          <div className="grid grid-cols-4 gap-2 p-1.5 bg-black/15 dark:bg-white/5 rounded-2xl border border-[var(--card-border)] text-center select-none">
            <div className="py-1.5 px-1 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 bg-amber-500/20 text-amber-500 border border-amber-500/40 shadow-sm">
              <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-amber-500 text-[#05080e] text-xs sm:text-sm flex items-center justify-center font-black shrink-0">1</span>
              <span className="truncate">Date</span>
            </div>
            <div className={`py-1.5 px-1 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 ${
              engineHours ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/40 shadow-sm' : 'text-[var(--text-muted)]'
            }`}>
              <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full text-xs sm:text-sm flex items-center justify-center font-black shrink-0 ${
                engineHours ? 'bg-emerald-500 text-white' : 'bg-black/20 dark:bg-white/10 text-[var(--text-muted)]'
              }`}>2</span>
              <span className="truncate">Hours</span>
            </div>
            <div className={`py-1.5 px-1 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 ${
              fuelLeft ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/40 shadow-sm' : 'text-[var(--text-muted)]'
            }`}>
              <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full text-xs sm:text-sm flex items-center justify-center font-black shrink-0 ${
                fuelLeft ? 'bg-emerald-500 text-white' : 'bg-black/20 dark:bg-white/10 text-[var(--text-muted)]'
              }`}>3</span>
              <span className="truncate">Fuel</span>
            </div>
            <div className="py-1.5 px-1 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 bg-emerald-500/20 text-emerald-500 border border-emerald-500/40 shadow-sm">
              <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-emerald-500 text-white text-xs sm:text-sm flex items-center justify-center font-black shrink-0">4</span>
              <span className="truncate">Tank</span>
            </div>
          </div>

          {/* ITEM 1: DEPARTURE DATE */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-r from-[#d48b32] to-[#b87322] text-[#05080e] font-black text-base sm:text-lg flex items-center justify-center shrink-0 shadow-md">
                  1
                </span>
                <label className="text-sm sm:text-base font-black uppercase tracking-wider text-[var(--foreground)] flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-amber-500" />
                  Departure Date
                </label>
              </div>
              <span className="text-xs font-bold text-amber-500">
                Turkey Time
              </span>
            </div>
            <DatePicker
              value={departureDate}
              onChange={setDepartureDate}
              required
            />
          </div>

          {/* ITEM 2: TOTAL ENGINE HOURS */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-r from-[#d48b32] to-[#b87322] text-[#05080e] font-black text-base sm:text-lg flex items-center justify-center shrink-0 shadow-md">
                  2
                </span>
                <label className="text-sm sm:text-base font-black uppercase tracking-wider text-[var(--foreground)] flex items-center gap-1.5">
                  <Gauge className="w-4 h-4 text-amber-500" />
                  Engine Hours
                </label>
              </div>
              {latestEngineHours !== null && (
                <span className="text-xs sm:text-sm font-semibold text-[var(--text-muted)]">
                  Last: <strong className="text-[var(--foreground)] font-bold">{Math.round(latestEngineHours)} h</strong>
                </span>
              )}
            </div>
            <input
              type="number"
              step="0.1"
              required
              placeholder="e.g. 750.5"
              value={engineHours}
              onChange={(e) => setEngineHours(e.target.value)}
              className="w-full h-13 sm:h-14 px-4 rounded-xl bg-[var(--input-bg)] border-2 border-[var(--input-border)] text-[var(--foreground)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-amber-500 text-lg sm:text-xl font-bold font-mono transition-all shadow-inner"
            />
          </div>

          {/* ITEM 3: FUEL LEFT */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-r from-[#d48b32] to-[#b87322] text-[#05080e] font-black text-base sm:text-lg flex items-center justify-center shrink-0 shadow-md">
                  3
                </span>
                <label className="text-sm sm:text-base font-black uppercase tracking-wider text-[var(--foreground)] flex items-center gap-1.5">
                  <Fuel className="w-4 h-4 text-amber-500" />
                  Fuel Left (Liters)
                </label>
              </div>
              <span className="text-xs sm:text-sm font-semibold text-[var(--text-muted)]">
                {latestFuelLeft !== null ? (
                  <>Last: <strong className="text-[var(--foreground)] font-bold">{Math.round(latestFuelLeft)} L</strong> · Max 270 L</>
                ) : (
                  'Capacity: 270 L'
                )}
              </span>
            </div>
            <input
              type="number"
              min="0"
              max={FUEL_CAPACITY_LITERS}
              required
              placeholder="e.g. 180"
              value={fuelLeft}
              onChange={(e) => setFuelLeft(e.target.value)}
              className="w-full h-13 sm:h-14 px-4 rounded-xl bg-[var(--input-bg)] border-2 border-[var(--input-border)] text-[var(--foreground)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-amber-500 text-lg sm:text-xl font-bold font-mono transition-all shadow-inner"
            />
          </div>

          {/* ITEM 4: SANITATION TANK */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-r from-[#d48b32] to-[#b87322] text-[#05080e] font-black text-base sm:text-lg flex items-center justify-center shrink-0 shadow-md">
                  4
                </span>
                <label className="text-sm sm:text-base font-black uppercase tracking-wider text-[var(--foreground)] flex items-center gap-1.5">
                  <Waves className="w-4 h-4 text-amber-500" />
                  Sanitation Tank
                </label>
              </div>
              <span
                className="text-xs sm:text-sm font-bold tracking-tight"
                style={{ color: sanitation.color.hex }}
              >
                {sanitation.daysLeft !== null
                  ? `${sanitation.daysLeft} days left`
                  : 'Due for pump-out'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'ok', label: 'OK' },
                  { id: 'soon', label: 'Pump soon' },
                  { id: 'needed', label: 'Pump needed' },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setTankStatus(option.id)}
                  className={`h-12 rounded-xl font-bold text-xs sm:text-sm transition-all border-2 flex items-center justify-center cursor-pointer ${
                    tankStatus === option.id
                      ? option.id === 'ok'
                        ? 'bg-emerald-100 dark:bg-emerald-600/20 border-emerald-500 text-emerald-900 dark:text-emerald-400 font-black shadow-sm'
                        : option.id === 'soon'
                          ? 'bg-amber-100 dark:bg-amber-600/20 border-amber-500 text-amber-900 dark:text-amber-400 font-black shadow-sm'
                          : 'bg-rose-100 dark:bg-rose-600/20 border-rose-500 text-rose-900 dark:text-rose-400 font-black shadow-sm'
                      : 'bg-[var(--input-bg)] border-[var(--input-border)] text-[var(--text-muted)] hover:text-[var(--foreground)]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </form>

        {/* Action Buttons Sticky Footer */}
        <div className="p-4 sm:p-5 border-t border-[var(--card-border)] bg-[var(--header-bg)] flex gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 h-13 sm:h-14 rounded-2xl bg-[var(--subcard-bg)] border border-[var(--card-border)] hover:bg-[var(--surface-card-hover)] text-[var(--foreground)] font-bold text-sm sm:text-base transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex-[2] h-13 sm:h-14 rounded-2xl bg-gradient-to-r from-[#d48b32] to-[#b87322] hover:from-[#e0973a] hover:to-[#c67e27] text-[#05080e] font-black text-sm sm:text-base shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <span className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5 text-[#05080e] stroke-[2.5]" />
                <span>Save Check In</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
