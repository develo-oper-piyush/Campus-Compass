"use server";

import { signIn as nextAuthSignIn, signOut as nextAuthSignOut } from "@/auth";
import { db, isDbConfigured } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { signupSchema, loginSchema } from "@/lib/validators/auth";
import { AuthError } from "next-auth";

export async function signUp(formData: {
  name: string;
  email: string;
  password: string;
}) {
  const parsed = signupSchema.safeParse(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { name, email, password } = parsed.data;

  if (!isDbConfigured()) {
    return {
      error:
        "Database is not connected yet. Please set your Neon DATABASE_URL in .env and run 'npm run db:push' to enable authentication.",
    };
  }

  try {
    // Check if user already exists
    const existing = await db.query.users.findFirst({
      where: eq(users.email, email),
    });
    if (existing) {
      return { error: "An account with this email already exists" };
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await db.insert(users).values({
      name,
      email,
      passwordHash,
      role: "student",
    });

    // Auto sign-in after registration
    try {
      await nextAuthSignIn("credentials", {
        email,
        password,
        redirect: false,
      });
      return { success: true };
    } catch {
      return { success: true, error: null };
    }
  } catch (err) {
    console.error("signUp error:", err);
    return {
      error:
        "Database connection error. Please check your Neon DATABASE_URL in .env and run 'npm run db:push' & 'npm run db:seed'.",
    };
  }
}

export async function signInAction(formData: {
  email: string;
  password: string;
  callbackUrl?: string;
}) {
  const parsed = loginSchema.safeParse(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  if (!isDbConfigured()) {
    return {
      error:
        "Database is not connected yet. Please set your Neon DATABASE_URL in .env and run 'npm run db:push' & 'npm run db:seed' to log in.",
    };
  }

  try {
    await nextAuthSignIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Invalid email or password" };
        default:
          return { error: "Something went wrong. Please try again." };
      }
    }
    return {
      error:
        "Database connection error. Please check your Neon DATABASE_URL in .env.",
    };
  }
}

export async function signOutAction() {
  await nextAuthSignOut({ redirectTo: "/" });
}
