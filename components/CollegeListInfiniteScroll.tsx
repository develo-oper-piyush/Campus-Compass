"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import CollegeCard, { type CollegeCardData } from "@/components/CollegeCard";
import SkeletonCard from "@/components/SkeletonCard";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap-config";
import { useGSAP } from "@gsap/react";

interface CollegeListInfiniteScrollProps {
  initialColleges: CollegeCardData[];
  initialCursor: string | null;
  searchParams: Record<string, string | string[]>;
}

export default function CollegeListInfiniteScroll({
  initialColleges,
  initialCursor,
  searchParams,
}: CollegeListInfiniteScrollProps) {
  const [colleges, setColleges] = useState(initialColleges);
  const [cursor, setCursor] = useState(initialCursor);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!containerRef.current) return;
    const cards = containerRef.current.querySelectorAll(".college-card");
    if (cards.length === 0) return;

    gsap.fromTo(
      cards,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.4,
        stagger: 0.05,
        ease: "power2.out",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 85%",
        },
      }
    );
  }, { dependencies: [colleges], scope: containerRef });

  // Reset when filters change
  useEffect(() => {
    setColleges(initialColleges);
    setCursor(initialCursor);
  }, [initialColleges, initialCursor]);

  const loadMore = useCallback(async () => {
    if (loading || !cursor) return;
    setLoading(true);

    try {
      const params = new URLSearchParams();
      params.set("cursor", cursor);
      params.set("limit", "12");

      Object.entries(searchParams).forEach(([key, value]) => {
        if (key === "cursor") return;
        if (Array.isArray(value)) {
          value.forEach((v) => params.append(key, v));
        } else if (value) {
          params.set(key, value);
        }
      });

      const res = await fetch(`/api/colleges?${params.toString()}`);
      const data = await res.json();

      setColleges((prev) => [...prev, ...data.colleges]);
      setCursor(data.nextCursor);
    } catch (error) {
      console.error("Failed to load more colleges:", error);
    } finally {
      setLoading(false);
    }
  }, [cursor, loading, searchParams]);

  // IntersectionObserver for infinite scroll
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && cursor && !loading) {
          loadMore();
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [cursor, loading, loadMore]);

  if (colleges.length === 0 && !loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mb-4 text-6xl">🎓</div>
        <h3 className="font-heading text-lg font-semibold mb-2">
          No colleges found
        </h3>
        <p className="text-sm text-muted-foreground max-w-md">
          Try adjusting your filters or search terms to discover more colleges.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div ref={containerRef} className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {colleges.map((college) => (
          <CollegeCard key={college.id} college={college} />
        ))}
        {loading &&
          Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={`skeleton-${i}`} />
          ))}
      </div>

      {/* Sentinel for IntersectionObserver */}
      {cursor && <div ref={sentinelRef} className="h-4" />}

      {/* Load More fallback button */}
      {cursor && !loading && (
        <div className="mt-6 flex justify-center">
          <Button variant="outline" onClick={loadMore}>
            Load More Colleges
          </Button>
        </div>
      )}

      {loading && (
        <div className="mt-4 flex justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        </div>
      )}

      {!cursor && colleges.length > 0 && (
        <p className="mt-8 text-center text-sm text-muted-foreground">
          You&apos;ve seen all {colleges.length} colleges
        </p>
      )}
    </div>
  );
}
