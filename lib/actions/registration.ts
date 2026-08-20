"use server";

import { db } from "@/db";
import { colleges, courses, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { registerCollegeFullSchema } from "@/lib/validators/college";
import { auth } from "@/auth";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export async function registerCollege(data: {
  name: string;
  city: string;
  state: string;
  type: "government" | "private" | "deemed";
  establishedYear: number;
  affiliation?: string;
  website?: string;
  logoUrl?: string;
  bannerUrl?: string;
  description: string;
  feesMin: number;
  feesMax: number;
  courses: Array<{
    name: string;
    degreeLevel: "undergraduate" | "postgraduate" | "diploma" | "phd";
    durationYears: number;
    feesTotal?: number;
    seats?: number;
    eligibility?: string;
  }>;
  // If not logged in, these fields create a college_admin account
  email?: string;
  password?: string;
}) {
  const parsed = registerCollegeFullSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  let userId: string;

  // Check if user is logged in
  const session = await auth();
  if (session?.user?.id) {
    userId = session.user.id;
  } else {
    // Create college_admin user
    if (!data.email || !data.password) {
      return { error: "Email and password required to create an account" };
    }

    const existing = await db.query.users.findFirst({
      where: eq(users.email, data.email),
    });

    if (existing) {
      return { error: "An account with this email already exists. Please log in first." };
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const [newUser] = await db
      .insert(users)
      .values({
        name: data.name,
        email: data.email,
        passwordHash,
        role: "college_admin",
      })
      .returning();

    userId = newUser.id;
  }

  // Create college
  const slug = slugify(data.name) + "-" + Date.now().toString(36);
  const [college] = await db
    .insert(colleges)
    .values({
      slug,
      name: parsed.data.name,
      city: parsed.data.city,
      state: parsed.data.state,
      type: parsed.data.type,
      establishedYear: parsed.data.establishedYear,
      affiliation: parsed.data.affiliation || null,
      website: parsed.data.website || null,
      logoUrl: parsed.data.logoUrl || null,
      bannerUrl: parsed.data.bannerUrl || null,
      description: parsed.data.description,
      feesMin: parsed.data.feesMin,
      feesMax: parsed.data.feesMax,
      status: "pending",
      submittedBy: userId,
    })
    .returning();

  // Create courses
  if (parsed.data.courses.length > 0) {
    await db.insert(courses).values(
      parsed.data.courses.map((c) => ({
        collegeId: college.id,
        name: c.name,
        degreeLevel: c.degreeLevel,
        durationYears: c.durationYears,
        feesTotal: c.feesTotal,
        seats: c.seats,
        eligibility: c.eligibility,
      }))
    );
  }

  revalidatePath("/admin/colleges");
  return { success: true, collegeId: college.id };
}
