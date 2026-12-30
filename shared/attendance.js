export class AttendanceInputError extends RangeError {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

export function calculateAttendance(attended, conducted, targetPercentage) {
  if (!Number.isInteger(attended) || !Number.isInteger(conducted) ||
      attended < 0 || conducted < 0 || attended > conducted) {
    throw new AttendanceInputError(
      'INVALID_ATTENDANCE',
      'Attendance counts must be non-negative integers, with attended no greater than conducted.'
    );
  }
  if (!Number.isFinite(targetPercentage) || targetPercentage <= 0 || targetPercentage > 100) {
    throw new AttendanceInputError(
      'INVALID_TARGET',
      'Target percentage must be greater than 0 and at most 100.'
    );
  }

  const percentage = conducted === 0 ? 0 : (attended / conducted) * 100;
  const target = targetPercentage / 100;
  const belowTarget = conducted > 0 && percentage < targetPercentage;
  const classesToTarget = !belowTarget
    ? 0
    : target === 1
      ? null
      : Math.ceil((target * conducted - attended) / (1 - target));
  const safeAbsences = Math.max(0, conducted === 0 ? 0 : Math.floor((attended / target) - conducted));
  let status;
  if (conducted === 0) status = 'below_target';
  else if (belowTarget) status = classesToTarget !== null && classesToTarget <= 2 ? 'warning' : 'below_target';
  else if (safeAbsences <= 1) status = 'target_achieved';
  else status = 'safe';

  return {
    attended,
    conducted,
    percentage: Number(percentage.toFixed(2)),
    targetPercentage,
    classesToTarget,
    safeAbsences,
    status
  };
}
