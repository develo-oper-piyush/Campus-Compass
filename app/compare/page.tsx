import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CompareTable, { type FullCollegeComparisonData } from "@/components/CompareTable";
import CollegeSearchAutocomplete from "@/components/CollegeSearchAutocomplete";
import { db, isDbConfigured } from "@/db";
import { colleges, courses, placements } from "@/db/schema";
import { inArray, eq, desc } from "drizzle-orm";
import { FALLBACK_FULL_COLLEGES } from "@/lib/fallback-data";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compare Colleges",
  description: "Compare fees, ratings, placement packages, and courses side-by-side across top colleges.",
};

interface ComparePageProps {
  searchParams: Promise<{ colleges?: string }>;
}

export default async function ComparePage({ searchParams }: ComparePageProps) {
  const session = await auth();
  const { colleges: collegesParam } = await searchParams;
  const slugs = collegesParam ? collegesParam.split(",").map((s) => s.trim()).filter(Boolean) : [];

  let fullCollegesData: FullCollegeComparisonData[] = [];

  if (slugs.length > 0) {
    if (isDbConfigured()) {
      try {
        const rawColleges = await db.query.colleges.findMany({
          where: inArray(colleges.slug, slugs),
          with: {
            courses: {
              columns: { name: true, feesTotal: true },
            },
            placements: {
              orderBy: [desc(placements.year)],
              limit: 1,
            },
          },
        });

        fullCollegesData = rawColleges.map((c) => ({
          id: c.id,
          slug: c.slug,
          name: c.name,
          city: c.city,
          state: c.state,
          type: c.type,
          establishedYear: c.establishedYear,
          logoUrl: c.logoUrl,
          feesMin: c.feesMin,
          feesMax: c.feesMax,
          ratingAvg: c.ratingAvg,
          ratingCount: c.ratingCount,
          courses: c.courses,
          latestPlacement: c.placements[0]
            ? {
                avgPackageLpa: c.placements[0].avgPackageLpa,
                highestPackageLpa: c.placements[0].highestPackageLpa,
                placementPercentage: c.placements[0].placementPercentage,
                topRecruiters: c.placements[0].topRecruiters,
              }
            : undefined,
        }));
      } catch {
        fullCollegesData = FALLBACK_FULL_COLLEGES.filter((c) => slugs.includes(c.slug));
      }
    } else {
      fullCollegesData = FALLBACK_FULL_COLLEGES.filter((c) => slugs.includes(c.slug));
    }
  }

  return (
    <>
      <Header user={session?.user} />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="font-heading text-3xl font-bold tracking-tight">Compare Colleges</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Compare up to 3 colleges side by side to make an informed decision.
              </p>
            </div>

            {slugs.length < 3 && (
              <div className="w-full md:w-auto">
                <CollegeSearchAutocomplete currentSlugs={slugs} />
              </div>
            )}
          </div>

          <CompareTable colleges={fullCollegesData} />
        </div>
      </main>
      <Footer />
    </>
  );
}
