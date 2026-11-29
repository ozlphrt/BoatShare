'use client';

import React, { useState } from 'react';
import { X, Calendar, Gauge, Fuel, Waves, CheckCircle2, AlertCircle } from 'lucide-react';
import { getTodayTurkey, calculateSanitationStatus, formatTurkishDate, FUEL_CAPACITY_LITERS } from '@/lib/calculations';
import { TankStatus } from '@/lib/types';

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
  const [departureDate, setDepartureDate] = useState<string>(getTodayTurkey());
  const [engineHours, setEngineHours] = useState<string>(
    latestEngineHours !== null ? latestEngineHours.toString() : ''
  );
  const [fuelLeft, setFuelLeft] = useState<string>(
    latestFuelLeft !== null ? latestFuelLeft.toString() : ''
  );
  const [tankStatus, setTankStatus] = useState<TankStatus>('ok');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  // Calculate sanitation countdown dynamically for the selected departure date
  const sanitationPreview = calculateSanitationStatus(lastPumpoutDate, tankStatus, departureDate);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validations
    if (!departureDate) {
      setErrorMessage('Please select a departure date.');
      return;
    }

    const parsedHours = parseFloat(engineHours);
    if (isNaN(parsedHours) || parsedHours < 0) {
      setErrorMessage('Please enter a valid engine meter reading (>= 0).');
      return;
    }

    if (fuelLeft === '' || fuelLeft === null || fuelLeft === undefined) {
      setErrorMessage('Fuel reading is required.');
      return;
    }

    const parsedFuel = parseFloat(fuelLeft);
    if (isNaN(parsedFuel) || parsedFuel < 0 || parsedFuel > FUEL_CAPACITY_LITERS) {
      setErrorMessage(`Fuel must be between 0 and ${FUEL_CAPACITY_LITERS} liters.`);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        eventDate: departureDate,
        engineHours: parsedHours,
        fuelLeft: parsedFuel,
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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-lg bg-[#151b26] border border-[#232d3d] sm:rounded-2xl rounded-t-2xl shadow-2xl p-6 overflow-y-auto max-h-[90vh] text-slate-100"
        role="dialog"
        aria-labelledby="checkin-title"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h2 id="checkin-title" className="text-xl font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              Departure Check In
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Confirm vessel readiness before departure
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs sm:text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Departure Date */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-amber-400" />
              Departure Date (Turkey)
            </label>
            <input
              type="date"
              required
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              className="w-full h-12 px-4 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-base"
            />
          </div>

          {/* Total Engine Hours */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Gauge className="w-4 h-4 text-amber-400" />
                Total Engine Hours
              </label>
              {latestEngineHours !== null && (
                <span className="text-[11px] text-slate-400">
                  Last: {latestEngineHours.toFixed(1)} h
                </span>
              )}
            </div>
            <input
              type="number"
              step="0.1"
              min="0"
              required
              placeholder="e.g. 750.5"
              value={engineHours}
              onChange={(e) => setEngineHours(e.target.value)}
              className="w-full h-12 px-4 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-base font-mono"
            />
          </div>

          {/* Fuel Left */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Fuel className="w-4 h-4 text-amber-400" />
                Fuel Left (0 - 270 Liters)
              </label>
              {latestFuelLeft !== null && (
                <span className="text-[11px] text-slate-400">
                  Last: {latestFuelLeft.toFixed(1)} L
                </span>
              )}
            </div>
            <input
              type="number"
              step="0.5"
              min="0"
              max={FUEL_CAPACITY_LITERS}
              required
              placeholder="e.g. 150"
              value={fuelLeft}
              onChange={(e) => setFuelLeft(e.target.value)}
              className="w-full h-12 px-4 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-base font-mono"
            />
          </div>

          {/* Sanitation Tank */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Waves className="w-4 h-4 text-amber-400" />
              Sanitation Tank Status
            </label>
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
                  className={`min-h-[44px] py-2 px-2 rounded-xl text-xs sm:text-sm font-bold border transition-all flex items-center justify-center ${
                    tankStatus === option.id
                      ? option.id === 'ok'
                        ? 'bg-[#11875D]/25 border-[#11875D] text-emerald-300'
                        : option.id === 'soon'
                        ? 'bg-[#FF9B54]/25 border-[#FF9B54] text-orange-300'
                        : 'bg-[#F65C66]/25 border-[#F65C66] text-rose-300'
                      : 'bg-[#090D1A] border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {/* Live countdown preview under tank field for selected departure date */}
            <div className="mt-2.5 p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs flex items-center justify-between">
              <span className="text-slate-400">
                Last pump-out:{' '}
                <strong className="text-slate-200">
                  {lastPumpoutDate ? formatTurkishDate(lastPumpoutDate) : 'None logged'}
                </strong>
              </span>
              <span
                className="font-bold tracking-tight text-sm"
                style={{ color: sanitationPreview.color.hex }}
              >
                {sanitationPreview.statusText}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 min-h-[48px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 min-h-[48px] rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-900/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isSubmitting ? (
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save Check In</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
