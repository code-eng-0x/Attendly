import { z } from 'zod';
import { AppError } from './errors.js';

export const idSchema = z.string().uuid();
export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}, 'Date must be a valid calendar date in YYYY-MM-DD format.');
export const timeSchema = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/);
export const colorSchema = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

export function parse(schema, value) {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new AppError(400, 'VALIDATION_ERROR', result.error.issues[0]?.message ?? 'Invalid request.');
  }
  return result.data;
}

export function parseId(value) {
  return parse(idSchema, value);
}
