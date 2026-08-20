"use server";

import { auth } from "@/auth";
import { db, isDbConfigured } from "@/db";
import { reviews, colleges } from "@/db/schema";
import { eq, avg, count, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { reviewSchema } from "@/lib/validators/review";

export async function submitReview(data: {
  collegeId: string;
  rating: number;
  title: string;
  content: string;
  pros?: string;
  cons?: string;
  courseStudied?: string;
  graduationYear?: number;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "You must be logged in to write a review" };
  }

  const parsed = reviewSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  if (!isDbConfigured()) {
    return { error: "Database connection required to submit reviews. Please configure DATABASE_URL in .env." };
  }

  try {
    await db.insert(reviews).values({
      ...parsed.data,
      userId: session.user.id,
    });

    // Update college rating stats
    const [stats] = await db
      .select({
        avgRating: avg(reviews.rating),
        totalCount: count(),
      })
      .from(reviews)
      .where(eq(reviews.collegeId, parsed.data.collegeId));

    if (stats) {
      await db
        .update(colleges)
        .set({
          ratingAvg: String(Number(stats.avgRating ?? 0).toFixed(1)),
          ratingCount: stats.totalCount,
        })
        .where(eq(colleges.id, parsed.data.collegeId));
    }

    // Get slug for revalidation
    const [college] = await db
      .select({ slug: colleges.slug })
      .from(colleges)
      .where(eq(colleges.id, parsed.data.collegeId));

    if (college) {
      revalidatePath(`/colleges/${college.slug}`);
    }

    return { success: true };
  } catch (err) {
    console.error("submitReview error:", err);
    return { error: "Database error submitting review. Please verify DATABASE_URL connection." };
  }
}

export async function updateReview(
  reviewId: string,
  data: {
    rating: number;
    title: string;
    content: string;
    pros?: string;
    cons?: string;
  }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "You must be logged in" };
  }

  const existing = await db.query.reviews.findFirst({
    where: eq(reviews.id, reviewId),
  });

  if (!existing || existing.userId !== session.user.id) {
    return { error: "Not authorized to edit this review" };
  }

  await db
    .update(reviews)
    .set({
      rating: data.rating,
      title: data.title,
      content: data.content,
      pros: data.pros,
      cons: data.cons,
    })
    .where(eq(reviews.id, reviewId));

  // Re-compute ratings
  const [stats] = await db
    .select({
      avgRating: avg(reviews.rating),
      totalCount: count(),
    })
    .from(reviews)
    .where(eq(reviews.collegeId, existing.collegeId));

  if (stats) {
    await db
      .update(colleges)
      .set({
        ratingAvg: String(Number(stats.avgRating ?? 0).toFixed(1)),
        ratingCount: stats.totalCount,
      })
      .where(eq(colleges.id, existing.collegeId));
  }

  revalidatePath("/dashboard/my-reviews");
  return { success: true };
}

export async function deleteReview(reviewId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "You must be logged in" };
  }

  const existing = await db.query.reviews.findFirst({
    where: eq(reviews.id, reviewId),
  });

  if (!existing || existing.userId !== session.user.id) {
    return { error: "Not authorized to delete this review" };
  }

  const collegeId = existing.collegeId;

  await db.delete(reviews).where(eq(reviews.id, reviewId));

  // Re-compute ratings
  const [stats] = await db
    .select({
      avgRating: avg(reviews.rating),
      totalCount: count(),
    })
    .from(reviews)
    .where(eq(reviews.collegeId, collegeId));

  await db
    .update(colleges)
    .set({
      ratingAvg: String(Number(stats?.avgRating ?? 0).toFixed(1)),
      ratingCount: stats?.totalCount ?? 0,
    })
    .where(eq(colleges.id, collegeId));

  revalidatePath("/dashboard/my-reviews");
  return { success: true };
}
