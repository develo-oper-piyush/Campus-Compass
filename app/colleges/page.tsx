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

  const page = Math.max(
    typeof params.page === "string" ? Number(params.page) || 1 : 1,
    1
  );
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
  const offset = (page - 1) * LIMIT;

  let initialColleges = FALLBACK_COLLEGES.slice(offset, offset + LIMIT).map((c) => ({
    ...c,
    createdAt: new Date(),
  }));
  let totalCount = FALLBACK_COLLEGES.length;

  if (!isDbConfigured() && (search || states.length > 0 || types.length > 0)) {
    let filtered = FALLBACK_COLLEGES;
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (c) => c.name.toLowerCase().includes(q) || c.city.toLowerCase().includes(q)
      );
    }
    if (states.length > 0) {
      filtered = filtered.filter((c) => states.includes(c.state));
    }
    if (types.length > 0) {
      filtered = filtered.filter((c) => types.includes(c.type));
    }
    totalCount = filtered.length;
    initialColleges = filtered.slice(offset, offset + LIMIT).map((c) => ({
      ...c,
      createdAt: new Date(),
    }));
  }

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
          .orderBy(sql`${colleges.createdAt} DESC`, sql`${colleges.id} ASC`)
          .limit(LIMIT)
          .offset(offset),
        db.select({ count: count() }).from(colleges).where(where),
      ]);

      if (collegeResults) {
        initialColleges = collegeResults;
        totalCount = totalResult.count;
      }
    } catch {
      // Quietly fall back to demo colleges
    }
  }

  const totalPages = Math.ceil(totalCount / LIMIT);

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
                currentPage={page}
                totalPages={totalPages}
                totalCount={totalCount}
                limit={LIMIT}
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
