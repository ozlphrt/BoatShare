'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Fuel,
  Waves,
  Wrench,
  Calendar,
  Gauge,
  Plus,
  Trash2,
  Camera,
  CheckCircle2,
  AlertCircle,
  FileText,
} from 'lucide-react';
import {
  getTodayTurkey,
  FUEL_CAPACITY_LITERS,
} from '@/lib/calculations';
import { MaintenanceSchedule, UpcomingMaintenanceJob } from '@/lib/types';

export type UpdateTab = 'refill' | 'pumpout' | 'maintenance';

interface UpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: UpdateTab;
  initialMaintenanceJob?: UpcomingMaintenanceJob | null;
  schedules: MaintenanceSchedule[];
  latestFuelLeft: number | null;
  latestEngineHours: number | null;
  onSaveRefill: (data: {
    eventDate: string;
    litersAdded: number;
    fuelLeftAfter: number;
  }) => Promise<void>;
  onSavePumpout: (data: { eventDate: string }) => Promise<void>;
  onSaveMaintenance: (data: {
    entryId: string;
    eventDate: string;
    scheduleId?: string;
    jobName: string;
    engineHours?: number;
    workItems: string[];
    receiptFile?: File | null;
  }) => Promise<void>;
}

export function UpdateModal({
  isOpen,
  onClose,
  defaultTab = 'refill',
  initialMaintenanceJob,
  schedules,
  latestFuelLeft,
  latestEngineHours,
  onSaveRefill,
  onSavePumpout,
  onSaveMaintenance,
}: UpdateModalProps) {
  const [activeTab, setActiveTab] = useState<UpdateTab>(defaultTab);

  // Refill state
  const [refillDate, setRefillDate] = useState<string>(getTodayTurkey());
  const [litersAdded, setLitersAdded] = useState<string>('');
  const [fuelLeftAfter, setFuelLeftAfter] = useState<string>('');

  // Pumpout state
  const [pumpoutDate, setPumpoutDate] = useState<string>(getTodayTurkey());

  // Maintenance state
  const [maintEntryId, setMaintEntryId] = useState<string>('');
  const [maintDate, setMaintDate] = useState<string>(getTodayTurkey());
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>('');
  const [customJobName, setCustomJobName] = useState<string>('');
  const [maintHours, setMaintHours] = useState<string>(
    latestEngineHours !== null ? latestEngineHours.toString() : ''
  );
  const [workItems, setWorkItems] = useState<string[]>(['']);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync default tab and generate fresh entry ID on open
  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
      setMaintEntryId(crypto.randomUUID());
      setErrorMessage(null);

      if (initialMaintenanceJob) {
        setActiveTab('maintenance');
        setSelectedScheduleId(initialMaintenanceJob.schedule.id);
        setCustomJobName(initialMaintenanceJob.schedule.name);
        if (initialMaintenanceJob.schedule.interval_type === 'hours') {
          setMaintHours(
            latestEngineHours !== null
              ? latestEngineHours.toString()
              : initialMaintenanceJob.targetReading?.toString() || ''
          );
        }
      }
    }
  }, [isOpen, defaultTab, initialMaintenanceJob, latestEngineHours]);

  // Auto-calculate suggested total fuel after refill
  const handleLitersAddedChange = (val: string) => {
    setLitersAdded(val);
    const added = parseFloat(val);
    if (!isNaN(added) && added > 0) {
      const current = latestFuelLeft ?? 0;
      const calculated = Math.min(FUEL_CAPACITY_LITERS, current + added);
      setFuelLeftAfter(calculated.toString());
    }
  };

  // Add work item row
  const addWorkItem = () => {
    setWorkItems((prev) => [...prev, '']);
  };

  const updateWorkItem = (index: number, value: string) => {
    setWorkItems((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const removeWorkItem = (index: number) => {
    setWorkItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Photo change handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      setErrorMessage('Receipt photo must be under 8 MB.');
      return;
    }

    setReceiptFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setReceiptPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  if (!isOpen) return null;

  // Selected schedule object
  const activeSchedule = schedules.find((s) => s.id === selectedScheduleId);
  const isHourSchedule = activeSchedule?.interval_type === 'hours';

  // Submit Refill
  const handleRefillSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const added = parseFloat(litersAdded);
    const total = parseFloat(fuelLeftAfter);

    if (isNaN(added) || added <= 0) {
      setErrorMessage('Please enter liters added (> 0).');
      return;
    }

    if (isNaN(total) || total < 0 || total > FUEL_CAPACITY_LITERS) {
      setErrorMessage(`Total fuel left must be between 0 and ${FUEL_CAPACITY_LITERS} L.`);
      return;
    }

    if (total < added) {
      setErrorMessage('Total fuel left cannot be less than liters added.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSaveRefill({
        eventDate: refillDate,
        litersAdded: added,
        fuelLeftAfter: total,
      });
      onClose();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save refill');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Pumpout
  const handlePumpoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!pumpoutDate) {
      setErrorMessage('Please select pump-out date.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSavePumpout({ eventDate: pumpoutDate });
      onClose();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save pump-out');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Maintenance
  const handleMaintenanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const jobTitle = activeSchedule ? activeSchedule.name : customJobName.trim();
    if (!jobTitle) {
      setErrorMessage('Please select a schedule or enter a job name.');
      return;
    }

    let parsedHours: number | undefined;
    if (isHourSchedule || maintHours.trim() !== '') {
      parsedHours = parseFloat(maintHours);
      if (isNaN(parsedHours) || parsedHours < 0) {
        setErrorMessage('Engine hours are required for this hour-based schedule.');
        return;
      }
    }

    const cleanItems = workItems.map((item) => item.trim()).filter(Boolean);

    setIsSubmitting(true);
    try {
      await onSaveMaintenance({
        entryId: maintEntryId,
        eventDate: maintDate,
        scheduleId: selectedScheduleId || undefined,
        jobName: jobTitle,
        engineHours: parsedHours,
        workItems: cleanItems,
        receiptFile,
      });
      onClose();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save maintenance');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-lg bg-[#0F172E] border border-slate-700 sm:rounded-2xl rounded-t-2xl shadow-2xl p-6 overflow-y-auto max-h-[90vh] text-slate-100"
        role="dialog"
        aria-labelledby="update-title"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h2 id="update-title" className="text-xl font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              Update Boat Log
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Refill fuel, record pump-out, or log maintenance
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

        {/* Tab Navigation Menu */}
        <div className="grid grid-cols-3 gap-2 mt-4 p-1 bg-[#090D1A] rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('refill')}
            className={`min-h-[44px] py-2 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'refill'
                ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Fuel className="w-4 h-4" />
            <span>Refill</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('pumpout')}
            className={`min-h-[44px] py-2 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'pumpout'
                ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Waves className="w-4 h-4" />
            <span>Pump-out</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('maintenance')}
            className={`min-h-[44px] py-2 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'maintenance'
                ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>Maintenance</span>
          </button>
        </div>

        {errorMessage && (
          <div className="mt-4 p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs sm:text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* REFILL TAB */}
        {activeTab === 'refill' && (
          <form onSubmit={handleRefillSubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-400" />
                Refill Date (Turkey)
              </label>
              <input
                type="date"
                required
                value={refillDate}
                onChange={(e) => setRefillDate(e.target.value)}
                className="w-full h-12 px-4 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-base"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-amber-400" />
                  Liters Added
                </label>
                {latestFuelLeft !== null && (
                  <span className="text-[11px] text-slate-400">
                    Before: {latestFuelLeft.toFixed(1)} L
                  </span>
                )}
              </div>
              <input
                type="number"
                step="0.5"
                min="0.1"
                max={FUEL_CAPACITY_LITERS}
                required
                placeholder="e.g. 80"
                value={litersAdded}
                onChange={(e) => handleLitersAddedChange(e.target.value)}
                className="w-full h-12 px-4 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-base font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Fuel className="w-4 h-4 text-amber-400" />
                Total Fuel Left After Refill (L)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max={FUEL_CAPACITY_LITERS}
                required
                placeholder="e.g. 230"
                value={fuelLeftAfter}
                onChange={(e) => setFuelLeftAfter(e.target.value)}
                className="w-full h-12 px-4 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-base font-mono"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Updates fuel tile and marks last refill date. Maximum {FUEL_CAPACITY_LITERS} L.
              </p>
            </div>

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
                className="flex-1 min-h-[48px] rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm shadow-lg shadow-amber-900/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span className="w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Save Refill</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* PUMP-OUT TAB */}
        {activeTab === 'pumpout' && (
          <form onSubmit={handlePumpoutSubmit} className="mt-4 space-y-4">
            <div className="p-3.5 rounded-xl bg-blue-950/40 border border-blue-800/50 text-xs text-blue-200">
              Recording a pump-out marks the sanitation tank as <strong>OK</strong> and restarts the 20-day countdown from the chosen event date.
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-400" />
                Pump-out Date (Turkey)
              </label>
              <input
                type="date"
                required
                value={pumpoutDate}
                onChange={(e) => setPumpoutDate(e.target.value)}
                className="w-full h-12 px-4 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-base"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                You can select an earlier date if setting up historical service.
              </p>
            </div>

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
                className="flex-1 min-h-[48px] rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-blue-900/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Save Pump-out</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* MAINTENANCE TAB */}
        {activeTab === 'maintenance' && (
          <form onSubmit={handleMaintenanceSubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-400" />
                Service Date (Turkey)
              </label>
              <input
                type="date"
                required
                value={maintDate}
                onChange={(e) => setMaintDate(e.target.value)}
                className="w-full h-12 px-4 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-base"
              />
            </div>

            {/* Scheduled vs Custom Job */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Wrench className="w-4 h-4 text-amber-400" />
                Select Job or Schedule
              </label>
              <select
                value={selectedScheduleId}
                onChange={(e) => {
                  setSelectedScheduleId(e.target.value);
                  if (e.target.value) {
                    const sch = schedules.find((s) => s.id === e.target.value);
                    if (sch) setCustomJobName(sch.name);
                  }
                }}
                className="w-full h-12 px-4 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
              >
                <option value="">-- One-off Custom Service --</option>
                {schedules.map((sch) => (
                  <option key={sch.id} value={sch.id}>
                    {sch.name} ({sch.interval_value}{sch.interval_type === 'hours' ? 'h' : ' mo'})
                  </option>
                ))}
              </select>
            </div>

            {!selectedScheduleId && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  One-off Job Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bilge pump replacement"
                  value={customJobName}
                  onChange={(e) => setCustomJobName(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                />
              </div>
            )}

            {/* Engine Hours */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Gauge className="w-4 h-4 text-amber-400" />
                  Engine Hours at Service {isHourSchedule && <span className="text-rose-400">*</span>}
                </label>
                {latestEngineHours !== null && (
                  <span className="text-[11px] text-slate-400">
                    Latest: {latestEngineHours.toFixed(1)} h
                  </span>
                )}
              </div>
              <input
                type="number"
                step="0.1"
                min="0"
                required={isHourSchedule}
                placeholder={isHourSchedule ? 'Required for hour schedules' : 'Optional'}
                value={maintHours}
                onChange={(e) => setMaintHours(e.target.value)}
                className="w-full h-12 px-4 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-base font-mono"
              />
            </div>

            {/* Itemized Work Items */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-amber-400" />
                  Work Items (Optional)
                </label>
                <button
                  type="button"
                  onClick={addWorkItem}
                  className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add item
                </button>
              </div>

              <div className="space-y-2">
                {workItems.map((item, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <input
                      type="text"
                      placeholder={
                        idx === 0
                          ? 'e.g. Changed engine oil'
                          : idx === 1
                          ? 'e.g. Replaced oil filter'
                          : 'e.g. Checked zinc anodes'
                      }
                      value={item}
                      onChange={(e) => updateWorkItem(idx, e.target.value)}
                      className="flex-1 h-10 px-3 rounded-lg bg-[#090D1A] border border-slate-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    {workItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeWorkItem(idx)}
                        className="p-2 text-slate-400 hover:text-rose-400 transition-colors"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Optional Receipt Photo */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-amber-400" />
                Receipt Photo (Optional, max 8 MB)
              </label>

              <div className="flex items-center gap-3">
                <label className="cursor-pointer min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-2 transition-all">
                  <Camera className="w-4 h-4 text-amber-400" />
                  <span>{receiptFile ? 'Change Photo' : 'Take or Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </label>
                {receiptFile && (
                  <button
                    type="button"
                    onClick={() => {
                      setReceiptFile(null);
                      setReceiptPreview(null);
                    }}
                    className="text-xs text-rose-400 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>

              {receiptPreview && (
                <div className="mt-3 relative w-24 h-24 rounded-lg overflow-hidden border border-slate-700 shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={receiptPreview}
                    alt="Receipt preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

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
                className="flex-1 min-h-[48px] rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm shadow-lg shadow-amber-900/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span className="w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Save Maintenance</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
