import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CollegeCard from "@/components/CollegeCard";
import CompareTray from "@/components/CompareTray";
import TextType from "@/components/TextType";
import RippleGrid from "@/components/RippleGrid";
import ScrollReveal from "@/components/ScrollReveal";
import Marquee from "@/components/ui/marquee";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { db, isDbConfigured } from "@/db";
import { colleges } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { auth } from "@/auth";
import {
  GraduationCap,
  Search,
  GitCompareArrows,
  Star,
  Building2,
  TrendingUp,
  Award,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

import { FALLBACK_COLLEGES } from "@/lib/fallback-data";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const session = await auth();
  let featuredColleges = FALLBACK_COLLEGES;

  if (isDbConfigured()) {
    try {
      const dbColleges = await db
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
        })
        .from(colleges)
        .where(eq(colleges.status, "approved"))
        .orderBy(desc(colleges.ratingAvg))
        .limit(6);

      if (dbColleges.length > 0) {
        featuredColleges = dbColleges;
      }
    } catch {
      // Quietly fall back to demo colleges
    }
  }

  return (
    <>
      <Header user={session?.user} />
      <main className="flex-1 overflow-hidden">
        {/* HERO SECTION */}
        <section className="relative bg-gradient-to-b from-primary/5 via-background to-background py-20 lg:py-28 overflow-hidden">
          <div className="absolute inset-0 opacity-25 pointer-events-none">
            <RippleGrid
              gridColor="#6366f1"
              gridSize={12}
              rippleIntensity={0.06}
              glowIntensity={0.15}
            />
          </div>

          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" /> India&apos;s #1 College Discovery Platform
            </div>

            <div className="min-h-[120px] flex items-center justify-center">
              <TextType
                text={[
                  "Navigate Your Journey to the Perfect College",
                  "Compare Fees, Placements & Student Reviews",
                  "Discover 500+ Top Indian Institutions",
                ]}
                typingSpeed={40}
                deletingSpeed={25}
                pauseDuration={2500}
                className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground max-w-4xl mx-auto leading-tight"
              />
            </div>

            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Explore 500+ top Indian universities, compare fees, placement statistics, verified student reviews, and make confident educational choices.
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Button size="lg" asChild className="gap-2 shadow-lg shadow-primary/25 rounded-full px-8">
                <Link href="/colleges">
                  <Search className="h-4 w-4" /> Explore Colleges
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="gap-2 rounded-full px-8">
                <Link href="/compare">
                  <GitCompareArrows className="h-4 w-4" /> Compare Colleges
                </Link>
              </Button>
            </div>

            {/* Quick stats banner */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-12 max-w-4xl mx-auto border-t border-border/40">
              {[
                { label: "Colleges Listed", value: "500+", icon: Building2 },
                { label: "Highest Package", value: "₹1.2 Cr", icon: TrendingUp },
                { label: "Student Reviews", value: "10,000+", icon: Star },
                { label: "Placement Rate", value: "92% Avg", icon: Award },
              ].map((stat, i) => (
                <div key={i} className="p-4 rounded-xl bg-card border border-border/40 text-center">
                  <stat.icon className="h-5 w-5 mx-auto text-primary mb-1" />
                  <p className="font-heading font-extrabold text-2xl text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURED COLLEGES */}
        <section className="py-16 bg-muted/20 overflow-hidden">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <Badge variant="outline" className="mb-2 uppercase tracking-wider text-[10px]">
                  Top Institutions
                </Badge>
                <h2 className="font-heading text-3xl font-bold tracking-tight">Featured Colleges</h2>
              </div>
              <Button variant="ghost" asChild className="gap-1.5 text-primary">
                <Link href="/colleges">
                  View All Colleges <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            <Marquee speedSeconds={30} pauseOnHover className="py-4">
              {featuredColleges.map((college) => (
                <div key={college.id} className="w-[340px] sm:w-[380px] shrink-0">
                  <CollegeCard college={college} />
                </div>
              ))}
            </Marquee>
          </div>
        </section>

        {/* HOW IT WORKS / FEATURES */}
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="text-center space-y-3 max-w-2xl mx-auto">
              <Badge variant="outline" className="uppercase tracking-wider text-[10px]">
                Why CampusCompass
              </Badge>
              <h2 className="font-heading text-3xl font-bold tracking-tight">Everything You Need to Choose Wisely</h2>
              <p className="text-sm text-muted-foreground">
                Data-driven insights and transparent peer reviews to guide your college admission decision.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  title: "1. Search & Filter",
                  desc: "Filter colleges by state, annual fee budget, rating, and college type in real-time.",
                  icon: Search,
                },
                {
                  title: "2. Side-by-Side Compare",
                  desc: "Compare up to 3 colleges on placements, course fees, top recruiters, and highlight best value.",
                  icon: GitCompareArrows,
                },
                {
                  title: "3. Verified Reviews",
                  desc: "Read honest pros, cons, and feedback directly written by current students and alumni.",
                  icon: CheckCircle2,
                },
              ].map((f, i) => (
                <div key={i} className="rounded-2xl border border-border/60 bg-card p-6 space-y-3 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <f.icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-heading font-bold text-lg">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CALL TO ACTION */}
        <section className="py-16 bg-primary text-primary-foreground">
          <div className="mx-auto max-w-5xl px-4 text-center space-y-6">
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready to find your ideal campus?
            </h2>
            <p className="text-primary-foreground/80 max-w-xl mx-auto text-sm sm:text-base">
              Start comparing colleges today or list your institution on CampusCompass.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <Button size="lg" variant="secondary" asChild className="rounded-full px-8 font-semibold">
                <Link href="/colleges">Get Started Now</Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="rounded-full px-8 bg-transparent text-primary-foreground border-primary-foreground/30 hover:bg-primary-foreground/10">
                <Link href="/register-college">List Your College</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <CompareTray />
    </>
  );
}

function SparklesIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  );
}
