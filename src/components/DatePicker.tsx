'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { getTodayTurkey, formatTurkishDate } from '@/lib/calculations';

interface DatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
  minDate?: string;
  maxDate?: string;
  className?: string;
}

export function DatePicker({
  value,
  onChange,
  label,
  required,
  minDate,
  maxDate,
  className = '',
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const nativeInputRef = useRef<HTMLInputElement>(null);

  // Parse current selected date or fallback to today
  const selectedDate = value ? new Date(value + 'T00:00:00') : new Date();
  const [viewYear, setViewYear] = useState(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(selectedDate.getMonth()); // 0-indexed

  const todayStr = getTodayTurkey();

  // Keep view aligned when value changes externally
  useEffect(() => {
    if (value) {
      const d = new Date(value + 'T00:00:00');
      if (!isNaN(d.getTime())) {
        setViewYear(d.getFullYear());
        setViewMonth(d.getMonth());
      }
    }
  }, [value]);

  // Close popup on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Month navigation
  const prevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  // Month Names
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

  // Days in month calculation
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay(); // 0 is Sunday
  // Convert so Monday is 0: Sunday (0) becomes 6, Monday (1) becomes 0
  const mondayFirstIndex = (firstDayIndex + 6) % 7;

  const handleSelectDay = (day: number) => {
    const mm = String(viewMonth + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    const dateStr = `${viewYear}-${mm}-${dd}`;
    onChange(dateStr);
    setIsOpen(false);
  };

  const handleSelectToday = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(todayStr);
    const today = new Date(todayStr + 'T00:00:00');
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setIsOpen(false);
  };

  const isToday = (day: number) => {
    const mm = String(viewMonth + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${viewYear}-${mm}-${dd}` === todayStr;
  };

  const isSelected = (day: number) => {
    if (!value) return false;
    const mm = String(viewMonth + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${viewYear}-${mm}-${dd}` === value;
  };

  const displayDateText = value ? formatTurkishDate(value) : 'Select date';
  const isSelectedToday = value === todayStr;

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {/* Hidden input for HTML form validation */}
      <input
        ref={nativeInputRef}
        type="date"
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />

      {/* Trigger Box */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full h-12 px-4 rounded-xl bg-[#0a0e16] hover:bg-[#101622] border border-slate-700 hover:border-amber-500/70 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-white transition-all flex items-center justify-between text-left group shadow-sm"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <CalendarIcon className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform shrink-0" />
          <span className="text-sm sm:text-base font-semibold text-slate-100 truncate">
            {displayDateText}
          </span>
          {isSelectedToday && (
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
              Today
            </span>
          )}
        </div>

        <span className="text-xs text-slate-400 font-mono pl-2 shrink-0">
          {value || 'YYYY-MM-DD'}
        </span>
      </button>

      {/* Dropdown Calendar Pop-up */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 z-50 w-full sm:w-[320px] bg-[#121824] border border-[#2d3a4e] rounded-2xl p-4 shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150">
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#232d3d]">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-extrabold text-white">
                {monthNames[viewMonth]} {viewYear}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleSelectToday}
                className="text-[10px] font-bold uppercase px-2 py-1 rounded-md bg-[#1c2433] hover:bg-amber-500/20 text-amber-400 border border-slate-700 hover:border-amber-500/40 transition-colors mr-1"
                title="Jump to Today"
              >
                Today
              </button>

              <button
                type="button"
                onClick={prevMonth}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Days of week header */}
          <div className="grid grid-cols-7 gap-1 text-center mb-1">
            {daysOfWeek.map((day) => (
              <span key={day} className="text-[11px] font-bold text-slate-400 py-1">
                {day}
              </span>
            ))}
          </div>

          {/* Days of month grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Empty offset padding for days before the 1st */}
            {Array.from({ length: mondayFirstIndex }).map((_, i) => (
              <div key={`empty-${i}`} className="h-9 w-full" />
            ))}

            {/* Days in month */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const selected = isSelected(day);
              const today = isToday(day);

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleSelectDay(day)}
                  className={`h-9 w-full rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center relative cursor-pointer ${
                    selected
                      ? 'bg-[#c4863e] text-[#0d121c] font-black shadow-md scale-105'
                      : today
                        ? 'bg-[#1c2433] text-amber-400 border border-amber-500/50 hover:bg-[#253043]'
                        : 'text-slate-200 hover:bg-[#1a2230] hover:text-white'
                  }`}
                >
                  <span>{day}</span>
                  {today && !selected && (
                    <span className="w-1 h-1 rounded-full bg-amber-400 absolute bottom-1" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom quick tip */}
          <div className="mt-3 pt-2 border-t border-[#232d3d] flex items-center justify-between text-[11px] text-slate-400">
            <span>Selected: <strong className="text-slate-200">{value}</strong></span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-amber-400 hover:underline font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
