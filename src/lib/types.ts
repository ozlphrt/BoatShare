export type Boat = {
  id: string;
  name: string;
  fuel_capacity_liters: number;
  pumpout_interval_days: number;
  timezone: string;
  created_at: string;
};

export type BoatMember = {
  id: string;
  boat_id: string;
  user_id: string;
  role: 'owner' | 'member';
  created_at: string;
  user_email?: string;
};

export type LogEntryKind = 'checkin' | 'refill' | 'pumpout' | 'maintenance';
export type TankStatus = 'ok' | 'soon' | 'needed';

export type LogEntry = {
  id: string;
  boat_id: string;
  created_by: string;
  kind: LogEntryKind;
  event_date: string; // YYYY-MM-DD
  created_at: string; // ISO timestamptz
  engine_hours: number | null;
  fuel_left_liters: number | null;
  fuel_added_liters: number | null;
  cost?: number | null;
  tank_status: TankStatus | null;
  schedule_id: string | null;
  job_name: string | null;
  receipt_path: string | null;
  author_name?: string;
  author_email?: string;
  items?: MaintenanceItem[];
};

export type MaintenanceSchedule = {
  id: string;
  boat_id: string;
  name: string;
  interval_type: 'hours' | 'months';
  interval_value: number;
  initial_reading: number | null;
  initial_date: string | null; // YYYY-MM-DD
  created_at: string;
};

export type MaintenanceItem = {
  id: string;
  entry_id: string;
  description: string;
  sort_order: number;
  created_at?: string;
};

export type BoatTask = {
  id: string;
  boat_id: string;
  title: string;
  is_completed: boolean;
  created_at: string;
  completed_at: string | null;
  created_by_name?: string;
};

export type StatusColorLevel = 'green' | 'yellow' | 'orange' | 'red' | 'deep_red';

export interface StatusColorInfo {
  level: StatusColorLevel;
  hex: string;
  label: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
}

export interface UpcomingMaintenanceJob {
  schedule: MaintenanceSchedule;
  targetReading?: number;
  targetDate?: string;
  lastReading?: number;
  lastDate?: string;
  remainingUnits: number;
  isOverdue: boolean;
  statusText: string;
  progressPercent: number;
  color: StatusColorInfo;
}
