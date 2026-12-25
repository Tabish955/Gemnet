import { z } from 'zod';

/**
 * Safely parse JSON from localStorage with zod schema validation.
 * Returns the validated data or a fallback value if parsing/validation fails.
 */
export function safeParseLocalStorage<T>(
  key: string,
  schema: z.ZodType<T>,
  fallback: T
): T {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return fallback;
    
    const parsed = JSON.parse(stored);
    const result = schema.safeParse(parsed);
    
    if (result.success) {
      return result.data;
    } else {
      console.warn(`Invalid localStorage data for key "${key}":`, result.error.message);
      // Remove corrupted data
      localStorage.removeItem(key);
      return fallback;
    }
  } catch (error) {
    console.warn(`Failed to parse localStorage for key "${key}":`, error);
    // Remove corrupted data
    localStorage.removeItem(key);
    return fallback;
  }
}

// Schema for scheduled test items
export const ScheduledItemSchema = z.object({
  id: z.string(),
  interval: z.number().positive(),
  nextRun: z.number().positive(),
});

export type ScheduledItem = z.infer<typeof ScheduledItemSchema>;

export const ScheduledItemsArraySchema = z.array(ScheduledItemSchema);

// Schema for speed data points
const SpeedDataPointSchema = z.object({
  time: z.number(),
  speed: z.number(),
});

// Schema for speed test results
export const SpeedTestResultSchema = z.object({
  id: z.string(),
  timestamp: z.number(),
  download: z.number(),
  upload: z.number(),
  ping: z.number(),
  jitter: z.number(),
  connectionType: z.enum(['wifi', '4g', '5g', '3g', '2g', 'ethernet', 'unknown']).optional(),
  server: z.object({
    name: z.string(),
    location: z.string(),
  }),
  client: z.object({
    isp: z.string(),
    ip: z.string().optional(),
    country: z.string().optional(),
    city: z.string().optional(),
  }),
  downloadData: z.array(SpeedDataPointSchema),
  uploadData: z.array(SpeedDataPointSchema),
});

export const SpeedTestHistorySchema = z.array(SpeedTestResultSchema);
