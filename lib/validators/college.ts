import { z } from "zod";

export const courseRowSchema = z.object({
  name: z.string().min(2, "Course name is required"),
  degreeLevel: z.enum(["undergraduate", "postgraduate", "diploma", "phd"]),
  durationYears: z.number().int().min(1).max(7),
  feesTotal: z.number().int().min(0).optional(),
  seats: z.number().int().min(1).optional(),
  eligibility: z.string().max(500).optional(),
});

export const registerCollegeStep1Schema = z.object({
  name: z.string().min(3, "College name must be at least 3 characters"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  type: z.enum(["government", "private", "deemed"]),
  establishedYear: z
    .number()
    .int()
    .min(1800)
    .max(new Date().getFullYear()),
  affiliation: z.string().optional(),
  website: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
});

export const registerCollegeStep2Schema = z.object({
  logoUrl: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
  bannerUrl: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
  description: z
    .string()
    .min(50, "Description must be at least 50 characters")
    .max(5000),
});

export const registerCollegeStep3Schema = z.object({
  feesMin: z.number().int().min(0, "Minimum fees cannot be negative"),
  feesMax: z.number().int().min(0, "Maximum fees cannot be negative"),
  courses: z.array(courseRowSchema).min(1, "Add at least one course"),
});

export const registerCollegeFullSchema = registerCollegeStep1Schema
  .merge(registerCollegeStep2Schema)
  .merge(registerCollegeStep3Schema);

export type RegisterCollegeInput = z.infer<typeof registerCollegeFullSchema>;
export type CourseRowInput = z.infer<typeof courseRowSchema>;
