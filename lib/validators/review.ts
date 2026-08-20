import { z } from "zod";

export const reviewSchema = z.object({
  collegeId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(3, "Title must be at least 3 characters").max(100),
  content: z.string().min(10, "Review must be at least 10 characters").max(2000),
  pros: z.string().max(500).optional(),
  cons: z.string().max(500).optional(),
  courseStudied: z.string().max(100).optional(),
  graduationYear: z.number().int().min(2000).max(2030).optional(),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
