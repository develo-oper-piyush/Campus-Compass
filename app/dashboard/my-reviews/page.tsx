import type { Metadata } from "next";
import { auth } from "@/auth";
import { db } from "@/db";
import { reviews, colleges } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import UserReviewCard from "./UserReviewCard";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "My Reviews",
};

export default async function MyReviewsPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const userReviews = await db
    .select({
      id: reviews.id,
      rating: reviews.rating,
      title: reviews.title,
      content: reviews.content,
      pros: reviews.pros,
      cons: reviews.cons,
      courseStudied: reviews.courseStudied,
      graduationYear: reviews.graduationYear,
      createdAt: reviews.createdAt,
      collegeName: colleges.name,
      collegeSlug: colleges.slug,
    })
    .from(reviews)
    .innerJoin(colleges, eq(reviews.collegeId, colleges.id))
    .where(eq(reviews.userId, session.user.id))
    .orderBy(desc(reviews.createdAt));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-xl font-bold">My Reviews</h2>
        <p className="text-sm text-muted-foreground">
          Reviews you have written for colleges.
        </p>
      </div>

      {userReviews.length > 0 ? (
        <div className="space-y-4">
          {userReviews.map((rev) => (
            <UserReviewCard key={rev.id} review={rev} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border/60 bg-card p-12 text-center space-y-3">
          <div className="text-4xl">✍️</div>
          <h3 className="font-heading text-base font-semibold">No reviews submitted yet</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            Visit any college page to share your experience and help future students make better choices.
          </p>
          <Button asChild className="mt-2">
            <Link href="/colleges">Explore Colleges</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
