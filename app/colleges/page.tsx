import { Suspense } from "react";
import { db, isDbConfigured } from "@/db";
import { colleges } from "@/db/schema";
import { auth } from "@/auth";
import {
  and,
  eq,
  gte,
  lte,
  or,
  ilike,
  inArray,
  sql,
  count,
  type SQL,
} from "drizzle-orm";
import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FilterSidebar from "@/components/FilterSidebar";
import CollegeListInfiniteScroll from "@/components/CollegeListInfiniteScroll";
import CompareTray from "@/components/CompareTray";
import { FALLBACK_COLLEGES } from "@/lib/fallback-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore Colleges",
  description:
    "Browse and filter top colleges across India. Compare fees, ratings, placements, and more.",
};

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CollegesPage({ searchParams }: PageProps) {
  const session = await auth();
  const params = await searchParams;

  const search = typeof params.search === "string" ? params.search : undefined;
  const states = Array.isArray(params.state)
    ? params.state
    : params.state
      ? [params.state]
      : [];
  const types = Array.isArray(params.type)
    ? params.type
    : params.type
      ? [params.type]
      : [];
  const feeMin = typeof params.feeMin === "string" ? Number(params.feeMin) : undefined;
  const feeMax = typeof params.feeMax === "string" ? Number(params.feeMax) : undefined;
  const minRating = typeof params.minRating === "string" ? params.minRating : undefined;

  // Build WHERE conditions
  const conditions: SQL[] = [eq(colleges.status, "approved")];

  if (search) {
    conditions.push(
      or(
        ilike(colleges.name, `%${search}%`),
        ilike(colleges.city, `%${search}%`)
      )!
    );
  }

  if (states.length > 0) {
    conditions.push(inArray(colleges.state, states));
  }

  if (types.length > 0) {
    const validTypes = types.filter((t) =>
      ["government", "private", "deemed"].includes(t)
    ) as ("government" | "private" | "deemed")[];
    if (validTypes.length > 0) {
      conditions.push(inArray(colleges.type, validTypes));
    }
  }

  if (feeMin) {
    conditions.push(gte(colleges.feesMin, feeMin));
  }

  if (feeMax) {
    conditions.push(lte(colleges.feesMax, feeMax));
  }

  if (minRating) {
    conditions.push(gte(colleges.ratingAvg, minRating));
  }

  const where = and(...conditions);
  const LIMIT = 12;

  let initialColleges = FALLBACK_COLLEGES.map((c) => ({ ...c, createdAt: new Date() }));
  let totalCount = FALLBACK_COLLEGES.length;
  let initialCursor: string | null = null;

  if (isDbConfigured()) {
    try {
      const [collegeResults, [totalResult]] = await Promise.all([
        db
          .select({
            id: colleges.id,
            slug: colleges.slug,
            name: colleges.name,
            city: colleges.city,
            state: colleges.state,
            type: colleges.type,
            logoUrl: colleges.logoUrl,
            feesMin: colleges.feesMin,
            feesMax: colleges.feesMax,
            ratingAvg: colleges.ratingAvg,
            ratingCount: colleges.ratingCount,
            createdAt: colleges.createdAt,
          })
          .from(colleges)
          .where(where)
          .orderBy(sql`${colleges.createdAt} DESC`)
          .limit(LIMIT + 1),
        db.select({ count: count() }).from(colleges).where(where),
      ]);

      if (collegeResults.length > 0) {
        const hasMore = collegeResults.length > LIMIT;
        initialColleges = hasMore ? collegeResults.slice(0, LIMIT) : collegeResults;
        initialCursor = hasMore ? initialColleges[initialColleges.length - 1].createdAt.toISOString() : null;
        totalCount = totalResult.count;
      }
    } catch {
      // Quietly fall back to demo colleges
    }
  }

  // Flatten searchParams for passing to client
  const flatParams: Record<string, string | string[]> = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      flatParams[key] = value;
    }
  });

  return (
    <>
      <Header user={session?.user} />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="font-heading text-3xl font-bold tracking-tight">
              Explore Colleges
            </h1>
            <p className="mt-2 text-muted-foreground">
              Discover top institutions across India.{" "}
              <span className="font-medium text-foreground">
                {totalCount} colleges
              </span>{" "}
              match your criteria.
            </p>
          </div>

          {/* Main layout: sidebar + grid */}
          <div className="flex gap-8">
            <Suspense fallback={null}>
              <FilterSidebar totalCount={totalCount} />
            </Suspense>

            <div className="flex-1 min-w-0">
              <CollegeListInfiniteScroll
                initialColleges={initialColleges}
                initialCursor={initialCursor}
                searchParams={flatParams}
              />
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <CompareTray />
    </>
  );
}
