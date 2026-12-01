// MYBOYS Core Calculations and Status Colors
// Timezone: Europe/Istanbul

import { LogEntry, MaintenanceSchedule, StatusColorInfo, StatusColorLevel, UpcomingMaintenanceJob } from './types';

export type { StatusColorInfo, StatusColorLevel };

export const BOAT_TIMEZONE = 'Europe/Istanbul';
export const FUEL_CAPACITY_LITERS = 270;
export const PUMPOUT_INTERVAL_DAYS = 20;

/**
 * Format co-owner display name from email or stored author string
 * Returns either 'Erhan' or 'Ozalp'
 */
export function formatOwnerName(nameOrEmail?: string | null): string {
  if (!nameOrEmail) return 'Ozalp';
  const clean = nameOrEmail.trim().toLowerCase();
  if (clean.includes('erhan')) return 'Erhan';
  if (clean.includes('ozalp') || clean.includes('ozalph')) return 'Ozalp';
  if (clean === 'co-owner' || clean === 'owner' || clean === 'demo-user') return 'Ozalp';
  const prefix = nameOrEmail.split('@')[0].trim();
  return prefix.charAt(0).toUpperCase() + prefix.slice(1);
}

export const STATUS_COLORS: Record<StatusColorLevel, StatusColorInfo> = {
  green: {
    level: 'green',
    hex: '#11875D',
    label: 'Optimal',
    textClass: 'text-[#11875D]',
    bgClass: 'bg-[#11875D]',
    borderClass: 'border-[#11875D]',
  },
  yellow: {
    level: 'yellow',
    hex: '#F4CF4F',
    label: 'Notice',
    textClass: 'text-[#F4CF4F]',
    bgClass: 'bg-[#F4CF4F]',
    borderClass: 'border-[#F4CF4F]',
  },
  orange: {
    level: 'orange',
    hex: '#FF9B54',
    label: 'Warning',
    textClass: 'text-[#FF9B54]',
    bgClass: 'bg-[#FF9B54]',
    borderClass: 'border-[#FF9B54]',
  },
  red: {
    level: 'red',
    hex: '#F65C66',
    label: 'Due',
    textClass: 'text-[#F65C66]',
    bgClass: 'bg-[#F65C66]',
    borderClass: 'border-[#F65C66]',
  },
  deep_red: {
    level: 'deep_red',
    hex: '#C5324B',
    label: 'Overdue / Critical',
    textClass: 'text-[#C5324B]',
    bgClass: 'bg-[#C5324B]',
    borderClass: 'border-[#C5324B]',
  },
};

export const AMBER_LED = {
  hex: '#FFB020',
  label: 'Neutral',
  textClass: 'text-[#FFB020]',
  bgClass: 'bg-[#FFB020]',
};

// Urgency hierarchy: deep_red > red > orange > yellow > green
export const URGENCY_LEVELS: Record<StatusColorLevel, number> = {
  green: 1,
  yellow: 2,
  orange: 3,
  red: 4,
  deep_red: 5,
};

export function getMoreUrgent(a: StatusColorLevel, b: StatusColorLevel): StatusColorLevel {
  return URGENCY_LEVELS[a] >= URGENCY_LEVELS[b] ? a : b;
}

/**
 * Returns today's date in Turkey formatted as YYYY-MM-DD
 */
export function getTodayTurkey(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: BOAT_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date());
}

/**
 * Formats a Date object or ISO string to display in Turkish locale / short date format
 */
export function formatTurkishDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.slice(0, 10).split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

/**
 * Calculates calendar day differences between two YYYY-MM-DD dates in Turkey.
 * Positive if targetDate is after baseDate.
 */
export function diffCalendarDays(baseDate: string, targetDate: string): number {
  const [y1, m1, d1] = baseDate.split('-').map(Number);
  const [y2, m2, d2] = targetDate.split('-').map(Number);
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utc2 - utc1) / (1000 * 60 * 60 * 24));
}

/**
 * Clamps monthly target date to the last day of the destination month.
 * e.g., 2024-01-31 + 1 month = 2024-02-29
 */
export function addMonthsClamped(baseDate: string, months: number): string {
  const [y, m, d] = baseDate.split('-').map(Number);
  const totalMonths = y * 12 + (m - 1) + months;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = (totalMonths % 12) + 1;
  const daysInMonth = new Date(Date.UTC(targetYear, targetMonth, 0)).getUTCDate();
  const targetDay = Math.min(d, daysInMonth);

  const mm = String(targetMonth).padStart(2, '0');
  const dd = String(targetDay).padStart(2, '0');
  return `${targetYear}-${mm}-${dd}`;
}

/**
 * Sanitation countdown and status calculation
 */
export function calculateSanitationStatus(
  lastPumpoutDate: string | null,
  latestReportedTankStatus: 'ok' | 'soon' | 'needed' | null = null,
  referenceDate: string = getTodayTurkey(),
  intervalDays: number = PUMPOUT_INTERVAL_DAYS
): {
  daysLeft: number | null;
  statusText: string;
  color: StatusColorInfo;
} {
  if (!lastPumpoutDate) {
    return {
      daysLeft: null,
      statusText: 'No pump-out recorded',
      color: STATUS_COLORS.orange,
    };
  }

  const safeInterval = intervalDays > 0 ? intervalDays : PUMPOUT_INTERVAL_DAYS;
  const daysSince = diffCalendarDays(lastPumpoutDate, referenceDate);
  const daysLeft = safeInterval - daysSince;

  let text = '';
  let countdownLevel: StatusColorLevel;

  // 5-tier scale matching fuel:
  // 80-100%: green, 60-80%: yellow, 40-60%: orange, 20-40%: red, <20%: deep_red
  if (daysLeft >= Math.ceil(safeInterval * 0.8)) {
    countdownLevel = 'green';
    text = `${daysLeft} days left`;
  } else if (daysLeft >= Math.ceil(safeInterval * 0.6)) {
    countdownLevel = 'yellow';
    text = `${daysLeft} days left`;
  } else if (daysLeft >= Math.ceil(safeInterval * 0.4)) {
    countdownLevel = 'orange';
    text = `${daysLeft} days left`;
  } else if (daysLeft >= Math.ceil(safeInterval * 0.2)) {
    countdownLevel = 'red';
    text = `${daysLeft} days left`;
  } else if (daysLeft > 0) {
    countdownLevel = 'deep_red';
    text = `${daysLeft} day${daysLeft === 1 ? '' : 's'} left (Reserve)`;
  } else if (daysLeft === 0) {
    countdownLevel = 'deep_red';
    text = 'Due today';
  } else {
    countdownLevel = 'deep_red';
    const overdueDays = Math.abs(daysLeft);
    text = `${overdueDays} day${overdueDays === 1 ? '' : 's'} overdue`;
  }

  // Override by explicit reported tank status
  let finalLevel = countdownLevel;
  if (latestReportedTankStatus === 'soon') {
    finalLevel = getMoreUrgent(finalLevel, 'orange');
  } else if (latestReportedTankStatus === 'needed') {
    finalLevel = getMoreUrgent(finalLevel, 'red');
  }

  return {
    daysLeft,
    statusText: text,
    color: STATUS_COLORS[finalLevel],
  };
}

/**
 * Fuel left status and gauge calculation
 */
export function calculateFuelStatus(
  litersLeft: number | null,
  capacityLiters: number = FUEL_CAPACITY_LITERS
): {
  liters: number | null;
  percent: number;
  color: StatusColorInfo;
  statusText: string;
} {
  if (litersLeft === null || litersLeft === undefined) {
    return {
      liters: null,
      percent: 0,
      color: STATUS_COLORS.yellow,
      statusText: 'No fuel reading',
    };
  }

  const safeCapacity = capacityLiters > 0 ? capacityLiters : FUEL_CAPACITY_LITERS;
  const clamped = Math.max(0, Math.min(safeCapacity, litersLeft));
  const percent = Math.round((clamped / safeCapacity) * 100);

  // 5-stage fuel scale:
  // < 20% reserve: dark red
  // 20% - 40%: red
  // 40% - 60%: orange
  // 60% - 80%: yellow
  // 80% - 100%: green
  let level: StatusColorLevel;
  if (percent >= 80) {
    level = 'green';
  } else if (percent >= 60) {
    level = 'yellow';
  } else if (percent >= 40) {
    level = 'orange';
  } else if (percent >= 20) {
    level = 'red';
  } else {
    level = 'deep_red';
  }

  return {
    liters: litersLeft,
    percent,
    color: STATUS_COLORS[level],
    statusText: `${litersLeft} L (${percent}%)`,
  };
}

/**
 * Hour-based service status calculation
 */
export function calculateHourServiceStatus(hoursRemaining: number): StatusColorInfo {
  if (hoursRemaining > 25) {
    return STATUS_COLORS.green;
  } else if (hoursRemaining > 10) {
    return STATUS_COLORS.yellow;
  } else if (hoursRemaining > 0) {
    return STATUS_COLORS.orange;
  } else if (hoursRemaining === 0) {
    return STATUS_COLORS.red;
  } else {
    return STATUS_COLORS.deep_red;
  }
}

/**
 * Calendar service status calculation
 */
export function calculateCalendarServiceStatus(daysRemaining: number): StatusColorInfo {
  if (daysRemaining >= 31) {
    return STATUS_COLORS.green;
  } else if (daysRemaining >= 15) {
    return STATUS_COLORS.yellow;
  } else if (daysRemaining >= 1) {
    return STATUS_COLORS.orange;
  } else if (daysRemaining === 0) {
    return STATUS_COLORS.red;
  } else {
    return STATUS_COLORS.deep_red;
  }
}

/**
 * Evaluates upcoming maintenance jobs from schedules and completed maintenance logs
 */
export function evaluateUpcomingMaintenance(
  schedules: MaintenanceSchedule[],
  maintenanceEntries: LogEntry[],
  currentEngineHours: number | null,
  referenceDate: string = getTodayTurkey()
): UpcomingMaintenanceJob[] {
  return schedules.map((schedule) => {
    // Find all completions for this schedule
    const completions = maintenanceEntries
      .filter((e) => e.schedule_id === schedule.id)
      .sort((a, b) => {
        if (a.event_date !== b.event_date) {
          return b.event_date.localeCompare(a.event_date);
        }
        return b.created_at.localeCompare(a.created_at);
      });

    const latestCompletion = completions[0];

    if (schedule.interval_type === 'hours') {
      const lastReading =
        latestCompletion?.engine_hours ?? schedule.initial_reading ?? 0;
      const targetReading = lastReading + schedule.interval_value;
      const curReading = currentEngineHours ?? lastReading;
      const remainingUnits = targetReading - curReading;
      const isOverdue = remainingUnits < 0;

      // Progress bar represents REMAINING service interval life (consistent with fuel & sanitation):
      // 100% = fresh service (full interval remaining)
      // 0% = service due (0h remaining, dark red reserve)
      const remainingRatio = (remainingUnits / schedule.interval_value) * 100;
      const progressPercent = Math.max(0, Math.min(100, Math.round(remainingRatio)));

      // 5-tier status scale matching fuel (80-100% green, 60-80% yellow, 40-60% orange, 20-40% red, <20% dark red):
      let color: StatusColorInfo;
      if (remainingUnits <= 0) {
        color = STATUS_COLORS.deep_red;
      } else if (progressPercent >= 80) {
        color = STATUS_COLORS.green;
      } else if (progressPercent >= 60) {
        color = STATUS_COLORS.yellow;
      } else if (progressPercent >= 40) {
        color = STATUS_COLORS.orange;
      } else if (progressPercent >= 20) {
        color = STATUS_COLORS.red;
      } else {
        color = STATUS_COLORS.deep_red;
      }

      let statusText = '';
      if (remainingUnits > 0) {
        statusText = `${remainingUnits.toFixed(1)} h left`;
      } else if (remainingUnits === 0) {
        statusText = 'Due now';
      } else {
        statusText = `${Math.abs(remainingUnits).toFixed(1)} h overdue`;
      }

      return {
        schedule,
        targetReading,
        lastReading,
        remainingUnits,
        isOverdue,
        statusText,
        progressPercent,
        color,
      };
    } else {
      // Calendar months
      const lastDate =
        latestCompletion?.event_date ?? schedule.initial_date ?? referenceDate;
      const targetDate = addMonthsClamped(lastDate, schedule.interval_value);
      const remainingUnits = diffCalendarDays(referenceDate, targetDate);
      const totalIntervalDays = Math.max(1, diffCalendarDays(lastDate, targetDate));
      
      // Remaining life percentage for calendar schedule:
      const remainingRatio = (remainingUnits / totalIntervalDays) * 100;
      const progressPercent = Math.max(0, Math.min(100, Math.round(remainingRatio)));

      let color: StatusColorInfo;
      if (remainingUnits <= 0) {
        color = STATUS_COLORS.deep_red;
      } else if (progressPercent >= 80) {
        color = STATUS_COLORS.green;
      } else if (progressPercent >= 60) {
        color = STATUS_COLORS.yellow;
      } else if (progressPercent >= 40) {
        color = STATUS_COLORS.orange;
      } else if (progressPercent >= 20) {
        color = STATUS_COLORS.red;
      } else {
        color = STATUS_COLORS.deep_red;
      }
      const isOverdue = remainingUnits < 0;
      let statusText = '';
      if (remainingUnits > 0) {
        statusText = `${remainingUnits} day${remainingUnits === 1 ? '' : 's'} left`;
      } else if (remainingUnits === 0) {
        statusText = 'Due today';
      } else {
        const overdueDays = Math.abs(remainingUnits);
        statusText = `${overdueDays} day${overdueDays === 1 ? '' : 's'} overdue`;
      }

      return {
        schedule,
        targetDate,
        lastDate,
        remainingUnits,
        isOverdue,
        statusText,
        progressPercent,
        color,
      };
    }
  });
}

/**
 * Calculates Rocker LED states
 */
export function calculateCheckInLed(latestCheckinTimestamp: string | null): {
  color: string;
  level: 'green' | 'yellow' | 'red';
  hoursSince: number | null;
  label: string;
} {
  if (!latestCheckinTimestamp) {
    return {
      color: STATUS_COLORS.red.hex,
      level: 'red',
      hoursSince: null,
      label: 'No check-out recorded - due now',
    };
  }

  const checkinTime = new Date(latestCheckinTimestamp).getTime();
  const now = Date.now();
  const diffHours = Math.max(0, (now - checkinTime) / (1000 * 60 * 60));

  if (diffHours < 12) {
    return {
      color: STATUS_COLORS.green.hex,
      level: 'green',
      hoursSince: diffHours,
      label: `Checked out ${diffHours.toFixed(1)} h ago (Active)`,
    };
  } else if (diffHours < 24) {
    return {
      color: STATUS_COLORS.yellow.hex,
      level: 'yellow',
      hoursSince: diffHours,
      label: `Checked out ${diffHours.toFixed(1)} h ago (Notice)`,
    };
  } else {
    return {
      color: STATUS_COLORS.red.hex,
      level: 'red',
      hoursSince: diffHours,
      label: `Checked out ${diffHours.toFixed(1)} h ago (Overdue)`,
    };
  }
}

export function calculateUpdateLed(
  sanitationLevel: StatusColorLevel | null,
  fuelLevel: StatusColorLevel | null,
  engineLevel: StatusColorLevel | null,
  maintenanceLevels: StatusColorLevel[]
): {
  color: string;
  level: StatusColorLevel | 'amber';
  label: string;
} {
  const levels = [
    sanitationLevel,
    fuelLevel,
    engineLevel,
    ...maintenanceLevels,
  ].filter((lvl): lvl is StatusColorLevel => lvl !== null);

  if (levels.length === 0) {
    return {
      color: AMBER_LED.hex,
      level: 'amber',
      label: 'No active readings or schedules (Standby)',
    };
  }

  let worst: StatusColorLevel = 'green';
  for (const lvl of levels) {
    worst = getMoreUrgent(worst, lvl);
  }

  return {
    color: STATUS_COLORS[worst].hex,
    level: worst,
    label: `Overall Boat Status: ${STATUS_COLORS[worst].label}`,
  };
}

/**
 * Finds the latest relevant entries by event_date (with created_at as tie-breaker)
 */
export function getLatestLogEntry(entries: LogEntry[], kind?: LogEntry['kind']): LogEntry | null {
  const filtered = kind ? entries.filter((e) => e.kind === kind) : [...entries];
  if (filtered.length === 0) return null;

  return filtered.sort((a, b) => {
    if (a.event_date !== b.event_date) {
      return b.event_date.localeCompare(a.event_date);
    }
    return b.created_at.localeCompare(a.created_at);
  })[0];
}
