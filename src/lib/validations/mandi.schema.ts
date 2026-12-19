import { z } from "zod";

export const MandiQuerySchema = z.object({
  state: z.string().default("West Bengal"),
  district: z.string().optional(),
  commodity: z.string().optional(),
  market: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

export type MandiQueryParams = z.infer<typeof MandiQuerySchema>;

export const MandiRecordSchema = z.object({
  id: z.string(),
  state: z.string(),
  district: z.string(),
  market: z.string(),
  commodity: z.string(),
  variety: z.string(),
  grade: z.string(),
  arrivalDate: z.string(),
  minPrice: z.number().nonnegative(),
  maxPrice: z.number().nonnegative(),
  modalPrice: z.number().nonnegative(),
  pricePerKg: z.number().nonnegative(),
  isLive: z.boolean(),
  source: z.string(),
  freshnessStatus: z.enum(["today", "yesterday", "recent", "stale", "benchmark_archive"]).default("recent"),
  cachedAt: z.string().optional(),
  fromCache: z.boolean().optional(),
});
