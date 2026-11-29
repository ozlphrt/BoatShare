// Test script to verify all calculation specifications
import {
  diffCalendarDays,
  addMonthsClamped,
  calculateSanitationStatus,
  calculateFuelStatus,
  calculateHourServiceStatus,
  calculateCalendarServiceStatus,
  calculateCheckInLed,
  calculateUpdateLed,
  STATUS_COLORS,
} from '../calculations';

function assert(cond: boolean, msg: string) {
  if (!cond) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

console.log('--- RUNNING CALCULATIONS VERIFICATION ---');

// 1. Day difference & Turkey midnight rollover
assert(diffCalendarDays('2026-11-20', '2026-11-29') === 9, 'diffCalendarDays 9 days');
assert(diffCalendarDays('2026-11-29', '2026-11-29') === 0, 'diffCalendarDays 0 days');

// 2. Month clamping
assert(addMonthsClamped('2024-01-31', 1) === '2024-02-29', 'Leap year Feb clamp');
assert(addMonthsClamped('2023-01-31', 1) === '2023-02-28', 'Standard Feb clamp');
assert(addMonthsClamped('2024-06-10', 12) === '2025-06-10', '12 month same day');

// 3. Sanitation status
// Day 0 of pumpout -> 20 days left -> green
const sDay0 = calculateSanitationStatus('2026-11-29', null, '2026-11-29');
assert(sDay0.daysLeft === 20, 'Pumpout on same day is 20 days left');
assert(sDay0.statusText === '20 days left', 'Text is 20 days left');
assert(sDay0.color.hex === STATUS_COLORS.green.hex, 'Color is green');

// Day 20 of pumpout -> 0 days left -> Due today -> red
const sDay20 = calculateSanitationStatus('2026-11-09', null, '2026-11-29');
assert(sDay20.daysLeft === 0, 'Day 20 is 0 days left');
assert(sDay20.statusText === 'Due today', 'Day 20 is Due today');
assert(sDay20.color.hex === STATUS_COLORS.red.hex, 'Day 20 color is red');

// Day 21 of pumpout -> -1 days left -> 1 day overdue -> deep_red
const sDay21 = calculateSanitationStatus('2026-11-08', null, '2026-11-29');
assert(sDay21.daysLeft === -1, 'Day 21 is -1 days left');
assert(sDay21.statusText === '1 day overdue', 'Day 21 is 1 day overdue');
assert(sDay21.color.hex === STATUS_COLORS.deep_red.hex, 'Day 21 color is deep_red');

// Tank status overrides
const sSoon = calculateSanitationStatus('2026-11-29', 'soon', '2026-11-29');
assert(sSoon.color.hex === STATUS_COLORS.orange.hex, 'Pump-out soon raises to at least orange');

const sNeeded = calculateSanitationStatus('2026-11-29', 'needed', '2026-11-29');
assert(sNeeded.color.hex === STATUS_COLORS.red.hex, 'Pump-out needed raises to at least red');

// 4. Fuel status
// 150 L displays ~56% and deep green
const f150 = calculateFuelStatus(150);
assert(f150.percent === 56, `150 L is 56% (got ${f150.percent})`);
assert(f150.color.hex === STATUS_COLORS.green.hex, '150 L is green');

// Exact cutoffs
assert(calculateFuelStatus(136).color.hex === STATUS_COLORS.green.hex, '>135 is green');
assert(calculateFuelStatus(135).color.hex === STATUS_COLORS.yellow.hex, '135 is yellow');
assert(calculateFuelStatus(68).color.hex === STATUS_COLORS.yellow.hex, '>67.5 is yellow');
assert(calculateFuelStatus(67.5).color.hex === STATUS_COLORS.orange.hex, '67.5 is orange');
assert(calculateFuelStatus(28).color.hex === STATUS_COLORS.orange.hex, '>27 is orange');
assert(calculateFuelStatus(27).color.hex === STATUS_COLORS.red.hex, '27 is red');
assert(calculateFuelStatus(14).color.hex === STATUS_COLORS.red.hex, '>13.5 is red');
assert(calculateFuelStatus(13.5).color.hex === STATUS_COLORS.deep_red.hex, '13.5 is deep_red');
assert(calculateFuelStatus(0).color.hex === STATUS_COLORS.deep_red.hex, '0 is deep_red');

// 5. Hour service cutoffs
assert(calculateHourServiceStatus(26).hex === STATUS_COLORS.green.hex, '>25 is green');
assert(calculateHourServiceStatus(25).hex === STATUS_COLORS.yellow.hex, '25 is yellow');
assert(calculateHourServiceStatus(11).hex === STATUS_COLORS.yellow.hex, '11 is yellow');
assert(calculateHourServiceStatus(10).hex === STATUS_COLORS.orange.hex, '10 is orange');
assert(calculateHourServiceStatus(1).hex === STATUS_COLORS.orange.hex, '1 is orange');
assert(calculateHourServiceStatus(0).hex === STATUS_COLORS.red.hex, '0 is red');
assert(calculateHourServiceStatus(-1).hex === STATUS_COLORS.deep_red.hex, '-1 is deep red');

// 6. Calendar service cutoffs
assert(calculateCalendarServiceStatus(31).hex === STATUS_COLORS.green.hex, '31 is green');
assert(calculateCalendarServiceStatus(30).hex === STATUS_COLORS.yellow.hex, '30 is yellow');
assert(calculateCalendarServiceStatus(15).hex === STATUS_COLORS.yellow.hex, '15 is yellow');
assert(calculateCalendarServiceStatus(14).hex === STATUS_COLORS.orange.hex, '14 is orange');
assert(calculateCalendarServiceStatus(1).hex === STATUS_COLORS.orange.hex, '1 is orange');
assert(calculateCalendarServiceStatus(0).hex === STATUS_COLORS.red.hex, '0 is red');
assert(calculateCalendarServiceStatus(-1).hex === STATUS_COLORS.deep_red.hex, '-1 is deep red');

// 7. Check-in LED
assert(calculateCheckInLed(null).level === 'red', 'Null checkin is red');
const recentTime = new Date(Date.now() - 5 * 3600 * 1000).toISOString();
assert(calculateCheckInLed(recentTime).level === 'green', '<12h is green');
const midTime = new Date(Date.now() - 15 * 3600 * 1000).toISOString();
assert(calculateCheckInLed(midTime).level === 'yellow', '12-24h is yellow');
const oldTime = new Date(Date.now() - 25 * 3600 * 1000).toISOString();
assert(calculateCheckInLed(oldTime).level === 'red', '>=24h is red');

// 8. Update LED
assert(calculateUpdateLed(null, null, null, []).level === 'amber', 'Empty is amber');
assert(calculateUpdateLed('green', 'yellow', 'green', ['deep_red']).level === 'deep_red', 'Worst is deep red');

console.log('✓ ALL CALCULATION VERIFICATIONS PASSED SUCCESSFULLY!');
