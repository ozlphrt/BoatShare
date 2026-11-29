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
        <div className="flex items-center justify-between px-5 sm:px-7 py-4.5 border-b border-[var(--card-border)] bg-[var(--header-bg)] shrink-0">
          <div>
            <h2 id="checkin-title" className="text-xl sm:text-2xl font-black text-[var(--foreground)] flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
              Departure Check In
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
              Confirm vessel readiness and log readings before departure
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
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-5">
          {errorMessage && (
            <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/40 text-rose-200 text-sm flex items-start gap-2.5 shadow-md">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <span className="font-semibold leading-relaxed">{errorMessage}</span>
            </div>
          )}

          {/* Departure Date */}
          <div>
            <label className="block text-sm sm:text-base font-extrabold uppercase tracking-wider text-[var(--foreground)] mb-2 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-500" />
              Departure Date (Turkey)
            </label>
            <DatePicker
              value={departureDate}
              onChange={setDepartureDate}
              required
            />
          </div>

          {/* Total Engine Hours */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-[var(--foreground)] flex items-center gap-2">
                <Gauge className="w-4 h-4 text-amber-500" />
                Total Engine Hours
              </label>
              {latestEngineHours !== null && (
                <span className="text-xs sm:text-sm font-semibold text-[var(--text-muted)]">
                  Last: <strong className="text-[var(--foreground)]">{latestEngineHours.toFixed(1)} h</strong>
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
              className="w-full h-14 px-4.5 rounded-2xl bg-[var(--input-bg)] border-2 border-[var(--input-border)] text-[var(--foreground)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-amber-500 text-lg sm:text-xl font-bold font-mono transition-all shadow-inner"
            />
          </div>

          {/* Fuel Left */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-[var(--foreground)] flex items-center gap-2">
                <Fuel className="w-4 h-4 text-amber-500" />
                Fuel Left (0 – 270 L)
              </label>
              {latestFuelLeft !== null && (
                <span className="text-xs sm:text-sm font-semibold text-[var(--text-muted)]">
                  Last: <strong className="text-[var(--foreground)]">{Math.round(latestFuelLeft)} L</strong>
                </span>
              )}
            </div>
            <input
              type="number"
              min="0"
              max={FUEL_CAPACITY_LITERS}
              required
              placeholder="e.g. 180"
              value={fuelLeft}
              onChange={(e) => setFuelLeft(e.target.value)}
              className="w-full h-14 px-4.5 rounded-2xl bg-[var(--input-bg)] border-2 border-[var(--input-border)] text-[var(--foreground)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-amber-500 text-lg sm:text-xl font-bold font-mono transition-all shadow-inner"
            />
          </div>

          {/* Sanitation Tank Status */}
          <div>
            <label className="block text-sm sm:text-base font-extrabold uppercase tracking-wider text-[var(--foreground)] mb-2 flex items-center gap-2">
              <Waves className="w-4 h-4 text-amber-500" />
              Sanitation Tank Status
            </label>
            <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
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
                  className={`h-13 rounded-2xl font-bold text-xs sm:text-sm transition-all border-2 flex items-center justify-center cursor-pointer ${
                    tankStatus === option.id
                      ? option.id === 'ok'
                        ? 'bg-emerald-600/20 border-emerald-500 text-emerald-500 dark:text-emerald-400 font-extrabold shadow-sm'
                        : option.id === 'soon'
                          ? 'bg-amber-600/20 border-amber-500 text-amber-500 dark:text-amber-400 font-extrabold shadow-sm'
                          : 'bg-rose-600/20 border-rose-500 text-rose-500 dark:text-rose-400 font-extrabold shadow-sm'
                      : 'bg-[var(--input-bg)] border-[var(--input-border)] text-[var(--text-muted)] hover:text-[var(--foreground)]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {/* Countdown Info Card */}
            <div className="mt-3 p-3.5 rounded-2xl bg-[var(--subcard-bg)] border border-[var(--subcard-border)] text-xs sm:text-sm flex items-center justify-between">
              <span className="text-[var(--text-muted)]">
                Last pump-out: <strong className="text-[var(--foreground)]">{lastPumpoutDate ? formatTurkishDate(lastPumpoutDate) : 'Never'}</strong>
              </span>
              <span
                className="font-bold tracking-tight text-sm"
                style={{ color: sanitation.color.hex }}
              >
                {sanitation.daysLeft !== null
                  ? `${sanitation.daysLeft} days left`
                  : 'Due for pump-out'}
              </span>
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
            className="flex-[2] h-13 sm:h-14 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm sm:text-base shadow-xl shadow-emerald-950/40 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>Save Check In</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
