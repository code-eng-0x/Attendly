import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateAttendance } from './attendance.js';

test('calculates target classes and safe absences', () => {
  assert.equal(calculateAttendance(6, 10, 75).classesToTarget, 6);
  assert.equal(calculateAttendance(9, 10, 75).safeAbsences, 2);
  assert.equal(calculateAttendance(12, 14, 75).status, 'safe');
});

test('classifies a small deficit as a warning', () => {
  assert.equal(calculateAttendance(7, 10, 75).classesToTarget, 2);
  assert.equal(calculateAttendance(7, 10, 75).status, 'warning');
});

test('treats cancelled classes as excluded when caller supplies conducted count', () => {
  assert.equal(calculateAttendance(7, 9, 75).percentage, 77.78);
});

test('handles no classes and an unattainable 100 percent target', () => {
  assert.equal(calculateAttendance(0, 0, 75).percentage, 0);
  assert.equal(calculateAttendance(0, 4, 75).percentage, 0);
  assert.equal(calculateAttendance(0, 4, 75).classesToTarget, 12);
  assert.equal(calculateAttendance(3, 5, 100).classesToTarget, null);
  assert.equal(calculateAttendance(0, 0, 75).status, 'below_target');
  assert.equal(calculateAttendance(8, 10, 75).status, 'target_achieved');
  assert.equal(calculateAttendance(10, 10, 100).classesToTarget, 0);
});

test('rejects invalid counts and targets', () => {
  assert.throws(() => calculateAttendance(4, 3, 75), { code: 'INVALID_ATTENDANCE' });
  assert.throws(() => calculateAttendance(1, 2, 0), { code: 'INVALID_TARGET' });
});
