import { calculateAttendance as calculateShared, AttendanceInputError } from '../../../shared/attendance.js';
import { AppError } from './errors.js';

export function calculateAttendance(attended, conducted, targetPercentage) {
  try {
    return calculateShared(attended, conducted, targetPercentage);
  } catch (error) {
    if (error instanceof AttendanceInputError) {
      throw new AppError(400, error.code, error.message);
    }
    throw error;
  }
}
