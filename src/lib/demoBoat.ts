import { Boat, BoatTask, LogEntry, MaintenanceSchedule } from './types';

export const DEMO_BOAT_ID = '00000000-0000-0000-0000-00000000de01';

export const DEMO_BOAT: Boat = {
  id: DEMO_BOAT_ID,
  name: 'DEMOBOAT',
  fuel_capacity_liters: 270,
  pumpout_interval_days: 20,
  timezone: 'Europe/Istanbul',
  created_at: '2025-01-01T08:00:00.000Z',
};

function addDays(baseDateStr: string, offsetDays: number): string {
  const d = new Date(baseDateStr + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export interface DemoBoatDataset {
  schedules: MaintenanceSchedule[];
  entries: LogEntry[];
  tasks: BoatTask[];
}

/**
 * Generates 1 full year of realistic dummy marine logs, schedules, and tasks
 * anchored to `todayStr` (YYYY-MM-DD) so gauges and intervals are always current.
 */
export function generateDemoBoatDataset(todayStr: string): DemoBoatDataset {
  const oilScheduleId = '00000000-0000-0000-0000-00000000de11';
  const impellerScheduleId = '00000000-0000-0000-0000-00000000de12';
  const antifoulingScheduleId = '00000000-0000-0000-0000-00000000de13';

  const schedules: MaintenanceSchedule[] = [
    {
      id: oilScheduleId,
      boat_id: DEMO_BOAT_ID,
      name: 'Oil Change',
      interval_type: 'hours',
      interval_value: 100,
      initial_reading: 540,
      initial_date: addDays(todayStr, -360),
      created_at: addDays(todayStr, -360) + 'T09:00:00.000Z',
    },
    {
      id: impellerScheduleId,
      boat_id: DEMO_BOAT_ID,
      name: 'Impeller & Cooling',
      interval_type: 'hours',
      interval_value: 250,
      initial_reading: 550,
      initial_date: addDays(todayStr, -300),
      created_at: addDays(todayStr, -300) + 'T09:00:00.000Z',
    },
    {
      id: antifoulingScheduleId,
      boat_id: DEMO_BOAT_ID,
      name: 'Hull Paint & Anodes',
      interval_type: 'months',
      interval_value: 12,
      initial_reading: null,
      initial_date: addDays(todayStr, -140),
      created_at: addDays(todayStr, -140) + 'T09:00:00.000Z',
    },
  ];

  const entries: LogEntry[] = [];
  const pushEntry = (partial: Omit<LogEntry, 'boat_id' | 'created_by'>) => {
    entries.push({
      boat_id: DEMO_BOAT_ID,
      created_by: 'demo-owner',
      ...partial,
    });
  };

  // Simulated 1-year timeline (-355 days to -1 day)
  let hours = 540.0;
  let fuel = 190;

  const rideOffsets = [
    -352, -335, -318, -295, -276, -258, -240, -222, -205, -190,
    -175, -162, -148, -135, -122, -110, -98, -86, -74, -62,
    -50, -39, -28, -18, -9, -2,
  ];

  rideOffsets.forEach((offset, idx) => {
    const date = addDays(todayStr, offset);
    const author = idx % 2 === 0 ? 'Alex' : 'Sam';
    const hoursDelta = Number((5.2 + (idx % 4) * 1.8).toFixed(1));
    hours = Number((hours + hoursDelta).toFixed(1));
    const fuelBurn = Math.round(hoursDelta * 6.5);
    fuel = Math.max(38, fuel - fuelBurn);

    // Check-out entry
    pushEntry({
      id: `demo-checkin-${idx}`,
      kind: 'checkin',
      event_date: date,
      created_at: `${date}T16:30:00.000Z`,
      engine_hours: hours,
      fuel_left_liters: fuel,
      fuel_added_liters: null,
      tank_status: null,
      schedule_id: null,
      job_name: null,
      receipt_path: null,
      author_name: author,
    });

    // Periodic fuel refill when tank gets low
    if (fuel < 95) {
      const added = Math.min(265 - fuel, 130);
      fuel += added;
      const refillDate = addDays(todayStr, offset + 1);
      pushEntry({
        id: `demo-refill-${idx}`,
        kind: 'refill',
        event_date: refillDate,
        created_at: `${refillDate}T11:15:00.000Z`,
        engine_hours: null,
        fuel_left_liters: fuel,
        fuel_added_liters: added,
        cost: added * 44,
        tank_status: null,
        schedule_id: null,
        job_name: null,
        receipt_path: null,
        author_name: author,
      });
    }
  });

  // Periodic sanitation pump-outs every ~24 days, latest 5 days ago (15 days left!)
  const pumpoutOffsets = [-340, -310, -280, -250, -220, -192, -165, -138, -112, -85, -58, -31, -5];
  pumpoutOffsets.forEach((offset, idx) => {
    const date = addDays(todayStr, offset);
    pushEntry({
      id: `demo-pumpout-${idx}`,
      kind: 'pumpout',
      event_date: date,
      created_at: `${date}T14:10:00.000Z`,
      engine_hours: null,
      fuel_left_liters: null,
      fuel_added_liters: null,
      tank_status: 'ok',
      schedule_id: null,
      job_name: null,
      receipt_path: null,
      author_name: idx % 2 === 0 ? 'Sam' : 'Alex',
    });
  });

  // Completed recurring maintenance logs
  const oilDoneDate = addDays(todayStr, -125);
  pushEntry({
    id: 'demo-maint-oil-1',
    kind: 'maintenance',
    event_date: oilDoneDate,
    created_at: `${oilDoneDate}T13:00:00.000Z`,
    engine_hours: 650,
    fuel_left_liters: null,
    fuel_added_liters: null,
    cost: 6800,
    tank_status: null,
    schedule_id: oilScheduleId,
    job_name: 'Oil Change',
    receipt_path: null,
    author_name: 'Alex',
    items: [
      { id: 'demo-item-1', entry_id: 'demo-maint-oil-1', description: 'Replaced 15W-40 marine oil (6L)', sort_order: 0 },
      { id: 'demo-item-2', entry_id: 'demo-maint-oil-1', description: 'New oil & fuel filter', sort_order: 1 },
    ],
  });

  const hullDoneDate = addDays(todayStr, -140);
  pushEntry({
    id: 'demo-maint-hull-1',
    kind: 'maintenance',
    event_date: hullDoneDate,
    created_at: `${hullDoneDate}T15:20:00.000Z`,
    engine_hours: 628,
    fuel_left_liters: null,
    fuel_added_liters: null,
    cost: 18500,
    tank_status: null,
    schedule_id: antifoulingScheduleId,
    job_name: 'Hull Paint & Anodes',
    receipt_path: null,
    author_name: 'Sam',
    items: [
      { id: 'demo-item-3', entry_id: 'demo-maint-hull-1', description: '2 coats copper antifouling', sort_order: 0 },
      { id: 'demo-item-4', entry_id: 'demo-maint-hull-1', description: 'Replaced shaft & trim tab zincs', sort_order: 1 },
    ],
  });

  // Completed one-off tasks in History (rendered as Task badge!)
  const completedTaskHistory = [
    { id: 'demo-task-hist-1', offset: -210, title: 'Replace starboard fender line', author: 'Sam' },
    { id: 'demo-task-hist-2', offset: -92, title: 'Polish stainless bow rail', author: 'Alex' },
    { id: 'demo-task-hist-3', offset: -19, title: 'Test bilge pump float switch', author: 'Alex' },
  ];
  completedTaskHistory.forEach((t) => {
    const d = addDays(todayStr, t.offset);
    pushEntry({
      id: t.id,
      kind: 'maintenance',
      event_date: d,
      created_at: `${d}T12:45:00.000Z`,
      engine_hours: null,
      fuel_left_liters: null,
      fuel_added_liters: null,
      tank_status: null,
      schedule_id: null,
      job_name: t.title,
      receipt_path: null,
      author_name: t.author,
      items: [],
    });
  });

  // Sort newest first
  entries.sort((a, b) => {
    if (a.event_date !== b.event_date) return b.event_date.localeCompare(a.event_date);
    return b.created_at.localeCompare(a.created_at);
  });

  // Open & completed tasks
  const tasks: BoatTask[] = [
    {
      id: 'demo-open-task-1',
      boat_id: DEMO_BOAT_ID,
      title: 'Wash deck & salt residue',
      is_completed: false,
      created_at: addDays(todayStr, -4) + 'T10:00:00.000Z',
      completed_at: null,
      created_by_name: 'Alex',
    },
    {
      id: 'demo-open-task-2',
      boat_id: DEMO_BOAT_ID,
      title: 'Check fire extinguisher gauge',
      is_completed: false,
      created_at: addDays(todayStr, -2) + 'T15:30:00.000Z',
      completed_at: null,
      created_by_name: 'Sam',
    },
    {
      id: 'demo-done-task-1',
      boat_id: DEMO_BOAT_ID,
      title: 'Test bilge pump float switch',
      is_completed: true,
      created_at: addDays(todayStr, -21) + 'T09:00:00.000Z',
      completed_at: addDays(todayStr, -19) + 'T12:45:00.000Z',
      created_by_name: 'Alex',
    },
  ];

  return { schedules, entries, tasks };
}
