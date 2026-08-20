import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db, isDbConfigured } from "@/db";
import { colleges, courses, placements, reviews, users } from "@/db/schema";
import { eq, desc, sql, count } from "drizzle-orm";
import { auth } from "@/auth";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CollegeDetailHero from "@/components/CollegeDetailHero";
import StickyTabNav from "@/components/StickyTabNav";
import CourseTable from "@/components/CourseTable";
import PlacementChart from "@/components/PlacementChart";
import ReviewList from "@/components/ReviewList";
import CompareTray from "@/components/CompareTray";
import { FALLBACK_FULL_COLLEGES } from "@/lib/fallback-data";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!isDbConfigured()) {
    const fallback = FALLBACK_FULL_COLLEGES.find((c) => c.slug === slug);
    return {
      title: fallback?.name || "College Detail",
      description: `Explore details for ${fallback?.name || "this institution"}.`,
    };
  }

  try {
    const college = await db.query.colleges.findFirst({
      where: eq(colleges.slug, slug),
      columns: { name: true, city: true, state: true, description: true },
    });

    if (!college) return { title: "College Not Found" };

    return {
      title: college.name,
      description:
        college.description?.slice(0, 160) ||
        `Explore ${college.name} in ${college.city}, ${college.state}. View courses, placements, reviews and more.`,
    };
  } catch {
    const fallback = FALLBACK_FULL_COLLEGES.find((c) => c.slug === slug);
    return {
      title: fallback?.name || "College Detail",
      description: `Explore details for ${fallback?.name || "this institution"}.`,
    };
  }
}

export default async function CollegeDetailPage({ params }: PageProps) {
  const session = await auth();
  const { slug } = await params;

  let college: any = null;
  let collegeCourses: any[] = [];
  let collegePlacements: any[] = [];
  let collegeReviews: any[] = [];
  let ratingBreakdown: any[] = [];

  if (isDbConfigured()) {
    try {
      const [colRes, crsRes, plcRes, revRes, rtgRes] = await Promise.all([
        db.query.colleges.findFirst({
          where: eq(colleges.slug, slug),
        }),
        db
          .select()
          .from(courses)
          .where(
            eq(
              courses.collegeId,
              sql`(SELECT id FROM colleges WHERE slug = ${slug})`
            )
          ),
        db
          .select()
          .from(placements)
          .where(
            eq(
              placements.collegeId,
              sql`(SELECT id FROM colleges WHERE slug = ${slug})`
            )
          )
          .orderBy(desc(placements.year)),
        db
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
            userName: users.name,
          })
          .from(reviews)
          .innerJoin(users, eq(reviews.userId, users.id))
          .where(
            eq(
              reviews.collegeId,
              sql`(SELECT id FROM colleges WHERE slug = ${slug})`
            )
          )
          .orderBy(desc(reviews.createdAt)),
        db
          .select({
            rating: reviews.rating,
            count: count(),
          })
          .from(reviews)
          .where(
            eq(
              reviews.collegeId,
              sql`(SELECT id FROM colleges WHERE slug = ${slug})`
            )
          )
          .groupBy(reviews.rating),
      ]);

      college = colRes;
      collegeCourses = crsRes;
      collegePlacements = plcRes;
      collegeReviews = revRes;
      ratingBreakdown = rtgRes;
    } catch {
      // Fall through to fallback data
    }
  }

  // Fallback demo college details if DB query produced nothing
  if (!college) {
    const fallback = FALLBACK_FULL_COLLEGES.find((c) => c.slug === slug) || FALLBACK_FULL_COLLEGES[0];
    college = {
      id: fallback.id,
      slug: fallback.slug,
      name: fallback.name,
      city: fallback.city,
      state: fallback.state,
      type: fallback.type,
      establishedYear: fallback.establishedYear,
      logoUrl: fallback.logoUrl,
      bannerUrl: null,
      description: `${fallback.name} is a premier institution located in ${fallback.city}, ${fallback.state}. Established in ${fallback.establishedYear}, it is renowned for excellence in academics, research, and industry placements.`,
      website: "https://example.edu",
      feesMin: fallback.feesMin,
      feesMax: fallback.feesMax,
      ratingAvg: fallback.ratingAvg,
      ratingCount: fallback.ratingCount,
      status: "approved",
    };

    collegeCourses = fallback.courses.map((c: { name: string; feesTotal: number | null }, i: number) => ({
      id: `crs-${i}`,
      name: c.name,
      degreeLevel: "undergraduate",
      durationYears: 4,
      feesTotal: c.feesTotal,
      seats: 60,
      eligibility: "10+2 with minimum 75% marks and qualifying rank in entrance examination.",
    }));

    collegePlacements = [
      {
        id: "plc-1",
        year: 2024,
        avgPackageLpa: fallback.latestPlacement?.avgPackageLpa || "18.5",
        highestPackageLpa: fallback.latestPlacement?.highestPackageLpa || "85.0",
        placementPercentage: fallback.latestPlacement?.placementPercentage || "95.0",
        topRecruiters: fallback.latestPlacement?.topRecruiters || ["Google", "Microsoft", "Amazon"],
      },
    ];

    collegeReviews = [
      {
        id: "rev-1",
        rating: 5,
        title: "World-class faculty and unmatched placements",
        content: "Attending this campus was the best decision of my life. Great peer group and incredible placement support.",
        pros: "Top placements, vibrant campus culture",
        cons: "High academic workload",
        courseStudied: "Computer Science",
        graduationYear: 2024,
        createdAt: new Date(),
        userName: "Rahul Sharma",
      },
    ];
  }

  // Build rating histogram
  const ratingHistogram: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  ratingBreakdown.forEach((r) => {
    ratingHistogram[r.rating] = r.count;
  });

  return (
    <>
      <Header user={session?.user} />
      <main className="flex-1">
        <CollegeDetailHero college={college} />
        <StickyTabNav />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
          {/* Overview Section */}
          <section id="overview" className="pt-8 pb-12">
            <h2 className="font-heading text-2xl font-bold mb-6">Overview</h2>
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-8">
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                  {college.description}
                </p>

                {/* Frequently Asked Questions Accordion */}
                <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-sm space-y-4">
                  <h3 className="font-heading font-semibold text-lg">
                    Frequently Asked Questions
                  </h3>
                  <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="faq-1">
                      <AccordionTrigger className="text-sm font-medium">
                        What is the admission procedure for {college.name}?
                      </AccordionTrigger>
                      <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
                        Admissions are primarily based on national or state-level entrance exams (such as JEE Main/Advanced, CAT, or GATE) followed by counseling or merit lists. Check the specific course requirements in the Courses section.
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="faq-2">
                      <AccordionTrigger className="text-sm font-medium">
                        What are the hostel and campus facilities like?
                      </AccordionTrigger>
                      <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
                        The campus provides high-speed Wi-Fi, modern library access, sports complexes, mess dining halls, and separate hostel facilities for male and female students with 24/7 security.
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="faq-3">
                      <AccordionTrigger className="text-sm font-medium">
                        Are scholarships available for students?
                      </AccordionTrigger>
                      <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
                        Yes, merit-cum-means scholarships, government fee concessions for reserved categories, and tuition fee waivers (TFW) are available for eligible candidates based on academic performance and annual family income.
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>
              </div>
              <div className="rounded-2xl border border-border/60 bg-card p-5 h-fit">
                <h3 className="font-heading font-semibold text-sm mb-4">
                  Quick Facts
                </h3>
                <dl className="space-y-3 text-sm">
                  {[
                    { label: "Established", value: college.establishedYear },
                    { label: "Type", value: college.type?.charAt(0).toUpperCase() + college.type?.slice(1) },
                    { label: "Affiliation", value: college.affiliation },
                    { label: "Location", value: `${college.city}, ${college.state}` },
                    {
                      label: "Website",
                      value: college.website ? (
                        <a
                          href={college.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline"
                        >
                          Visit Website →
                        </a>
                      ) : null,
                    },
                  ]
                    .filter((item) => item.value)
                    .map((item) => (
                      <div key={item.label} className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">{item.label}</dt>
                        <dd className="font-medium text-right">{item.value}</dd>
                      </div>
                    ))}
                </dl>
              </div>
            </div>
          </section>

          {/* Courses Section */}
          <section id="courses" className="py-12 border-t border-border/40">
            <h2 className="font-heading text-2xl font-bold mb-6">
              Courses Offered ({collegeCourses.length})
            </h2>
            <CourseTable courses={collegeCourses} />
          </section>

          {/* Placements Section */}
          <section id="placements" className="py-12 border-t border-border/40">
            <h2 className="font-heading text-2xl font-bold mb-6">
              Placement Statistics
            </h2>
            <PlacementChart placements={collegePlacements} />
          </section>

          {/* Reviews Section */}
          <section id="reviews" className="py-12 border-t border-border/40">
            <h2 className="font-heading text-2xl font-bold mb-6">
              Student Reviews ({collegeReviews.length})
            </h2>
            <ReviewList
              reviews={collegeReviews}
              ratingHistogram={ratingHistogram}
              collegeId={college.id}
              ratingAvg={Number(college.ratingAvg) || 0}
              ratingCount={college.ratingCount ?? 0}
            />
          </section>
        </div>
      </main>
      <Footer />
      <CompareTray />
    </>
  );
}
