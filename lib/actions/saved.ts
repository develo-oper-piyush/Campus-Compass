"use server";

import { auth } from "@/auth";
import { db } from "@/db";
import { savedColleges, savedComparisons, colleges } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function saveCollege(collegeId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Login required", redirect: "/login" };
  }

  try {
    await db.insert(savedColleges).values({
      userId: session.user.id,
      collegeId,
    });
  } catch {
    // Unique constraint violation means already saved
    return { error: "College already saved" };
  }

  revalidatePath("/dashboard/saved-colleges");
  return { success: true };
}

export async function unsaveCollege(collegeId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Login required" };
  }

  await db
    .delete(savedColleges)
    .where(
      and(
        eq(savedColleges.userId, session.user.id),
        eq(savedColleges.collegeId, collegeId)
      )
    );

  revalidatePath("/dashboard/saved-colleges");
  return { success: true };
}

export async function isCollegeSaved(collegeId: string) {
  const session = await auth();
  if (!session?.user?.id) return false;

  const saved = await db.query.savedColleges.findFirst({
    where: and(
      eq(savedColleges.userId, session.user.id),
      eq(savedColleges.collegeId, collegeId)
    ),
  });

  return !!saved;
}

export async function getSavedColleges() {
  const session = await auth();
  if (!session?.user?.id) return [];

  const saved = await db.query.savedColleges.findMany({
    where: eq(savedColleges.userId, session.user.id),
    with: {
      college: true,
    },
    orderBy: (savedColleges, { desc }) => [desc(savedColleges.createdAt)],
  });

  return saved.map((s) => s.college);
}

export async function saveComparison(
  collegeSlugs: string[],
  name?: string
) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Login required", redirect: "/login" };
  }

  // Resolve slugs to IDs
  const collegeRecords = await Promise.all(
    collegeSlugs.map((slug) =>
      db.query.colleges.findFirst({
        where: eq(colleges.slug, slug),
        columns: { id: true },
      })
    )
  );

  const collegeIds = collegeRecords
    .filter(Boolean)
    .map((c) => c!.id);

  if (collegeIds.length < 2) {
    return { error: "Need at least 2 colleges to save a comparison" };
  }

  await db.insert(savedComparisons).values({
    userId: session.user.id,
    name: name || "Untitled comparison",
    collegeIds,
  });

  revalidatePath("/dashboard/saved-comparisons");
  return { success: true };
}

export async function renameComparison(comparisonId: string, name: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Login required" };
  }

  await db
    .update(savedComparisons)
    .set({ name })
    .where(
      and(
        eq(savedComparisons.id, comparisonId),
        eq(savedComparisons.userId, session.user.id)
      )
    );

  revalidatePath("/dashboard/saved-comparisons");
  return { success: true };
}

export async function deleteComparison(comparisonId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Login required" };
  }

  await db
    .delete(savedComparisons)
    .where(
      and(
        eq(savedComparisons.id, comparisonId),
        eq(savedComparisons.userId, session.user.id)
      )
    );

  revalidatePath("/dashboard/saved-comparisons");
  return { success: true };
}

export async function getSavedComparisons() {
  const session = await auth();
  if (!session?.user?.id) return [];

  const comparisons = await db.query.savedComparisons.findMany({
    where: eq(savedComparisons.userId, session.user.id),
    orderBy: (savedComparisons, { desc }) => [desc(savedComparisons.createdAt)],
  });

  // Resolve college IDs to details
  const result = await Promise.all(
    comparisons.map(async (comp) => {
      const collegeDetails = await Promise.all(
        (comp.collegeIds as string[]).map((id) =>
          db.query.colleges.findFirst({
            where: eq(colleges.id, id),
            columns: { id: true, slug: true, name: true, logoUrl: true, city: true, state: true },
          })
        )
      );
      return {
        ...comp,
        colleges: collegeDetails.filter((c): c is NonNullable<typeof c> => Boolean(c)),
      };
    })
  );

  return result;
}
