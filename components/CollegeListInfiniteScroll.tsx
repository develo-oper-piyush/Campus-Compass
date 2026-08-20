"use client";

import { useEffect, useRef, useState } from "react";
import CollegeCard, { type CollegeCardData } from "@/components/CollegeCard";
import CollegePagination from "@/components/CollegePagination";
import { gsap } from "@/lib/gsap-config";
import { useGSAP } from "@gsap/react";

interface CollegeListProps {
  initialColleges: CollegeCardData[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
  limit: number;
}

export default function CollegeListInfiniteScroll({
  initialColleges,
  currentPage,
  totalPages,
  totalCount,
  limit,
}: CollegeListProps) {
  const [colleges, setColleges] = useState(initialColleges);
  const containerRef = useRef<HTMLDivElement>(null);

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
  }, { dependencies: [colleges, currentPage], scope: containerRef });

  useEffect(() => {
    setColleges(initialColleges);
  }, [initialColleges]);

  if (colleges.length === 0) {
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
      </div>

      <CollegePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalCount={totalCount}
        limit={limit}
      />
    </div>
  );
}
