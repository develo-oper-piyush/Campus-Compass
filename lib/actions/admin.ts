"use server";

import { auth } from "@/auth";
import { db } from "@/db";
import { colleges } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function approveCollege(collegeId: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { error: "Admin access required" };
  }

  await db
    .update(colleges)
    .set({ status: "approved", updatedAt: new Date() })
    .where(eq(colleges.id, collegeId));

  revalidatePath("/admin/colleges");
  revalidatePath("/colleges");
  return { success: true };
}

export async function rejectCollege(collegeId: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { error: "Admin access required" };
  }

  await db
    .update(colleges)
    .set({ status: "rejected", updatedAt: new Date() })
    .where(eq(colleges.id, collegeId));

  revalidatePath("/admin/colleges");
  return { success: true };
}

export async function getPendingColleges() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return [];
  }

  return db.query.colleges.findMany({
    where: eq(colleges.status, "pending"),
    with: {
      submitter: {
        columns: { id: true, name: true, email: true },
      },
    },
    orderBy: (colleges, { desc }) => [desc(colleges.createdAt)],
  });
}
