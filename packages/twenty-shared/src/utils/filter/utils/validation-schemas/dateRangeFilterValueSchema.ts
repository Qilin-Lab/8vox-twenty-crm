import { Temporal } from 'temporal-polyfill';
import { z } from 'zod';

import { plainDateFilterValueSchema } from '@/utils/filter/utils/validation-schemas/filterValueScalarSchemas';

// 8vox: optional "HH:mm" bounds narrow a date-time range within its start and end days.
const timeOfDaySchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

// Both days are included, so a one-day range has the same start and end
export const dateRangeFilterValueSchema = z
  .string()
  .transform((value, context) => {
    try {
      return JSON.parse(value);
    } catch {
      context.addIssue({
        code: 'custom',
        message: 'Expected a stringified date range',
      });

      return z.NEVER;
    }
  })
  .pipe(
    z.strictObject({
      start: plainDateFilterValueSchema,
      end: plainDateFilterValueSchema,
      startTime: timeOfDaySchema.optional(),
      endTime: timeOfDaySchema.optional(),
    }),
  )
  .refine(
    ({ start, end }) => Temporal.PlainDate.compare(start, end) <= 0,
    'Expected the start of the range to be on or before its end',
  );
