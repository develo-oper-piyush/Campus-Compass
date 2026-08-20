"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { IndianRupee } from "lucide-react";
import { cn } from "@/lib/utils";

interface Course {
  id: string;
  name: string;
  degreeLevel: "undergraduate" | "postgraduate" | "diploma" | "phd";
  durationYears: number;
  feesTotal: number | null;
  seats: number | null;
  eligibility: string | null;
}

const degreeLevelLabels: Record<string, string> = {
  undergraduate: "UG",
  postgraduate: "PG",
  diploma: "Diploma",
  phd: "Ph.D.",
};

const degreeLevelColors: Record<string, string> = {
  undergraduate: "bg-blue-100 text-blue-800",
  postgraduate: "bg-purple-100 text-purple-800",
  diploma: "bg-amber-100 text-amber-800",
  phd: "bg-emerald-100 text-emerald-800",
};

export default function CourseTable({ courses }: { courses: Course[] }) {
  const [filter, setFilter] = useState<string>("all");

  const levels = ["all", ...new Set(courses.map((c) => c.degreeLevel))];
  const filtered =
    filter === "all"
      ? courses
      : courses.filter((c) => c.degreeLevel === filter);

  function formatFees(amount: number | null): string {
    if (!amount) return "—";
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
    return `₹${amount}`;
  }

  return (
    <div>
      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {levels.map((level) => (
          <Badge
            key={level}
            variant={filter === level ? "default" : "outline"}
            className="cursor-pointer capitalize"
            onClick={() => setFilter(level)}
          >
            {level === "all"
              ? "All Courses"
              : degreeLevelLabels[level] || level}
          </Badge>
        ))}
      </div>

      {/* Course Cards */}
      <div className="grid gap-3 sm:grid-cols-2">
        {filtered.map((course) => (
          <div
            key={course.id}
            className="rounded-xl border border-border/60 bg-card p-4 transition-colors hover:bg-accent/30"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="font-medium text-sm">{course.name}</h4>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px]",
                      degreeLevelColors[course.degreeLevel]
                    )}
                  >
                    {degreeLevelLabels[course.degreeLevel]}
                  </Badge>
                  <span>{course.durationYears} years</span>
                  {course.seats && <span>• {course.seats} seats</span>}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="flex items-center gap-0.5 text-sm font-semibold">
                  <IndianRupee className="h-3 w-3" />
                  {formatFees(course.feesTotal)}
                </div>
                <span className="text-[10px] text-muted-foreground">total</span>
              </div>
            </div>
            {course.eligibility && (
              <p className="mt-2 text-xs text-muted-foreground border-t border-border/40 pt-2">
                <span className="font-medium">Eligibility:</span>{" "}
                {course.eligibility}
              </p>
            )}
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-sm text-muted-foreground py-8">
          No courses found for this filter.
        </p>
      )}
    </div>
  );
}
