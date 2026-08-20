"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import RatingStars from "@/components/RatingStars";
import { useCompareStore, type CompareCollege } from "@/lib/stores/compare-store";
import { MapPin, IndianRupee } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CollegeCardData {
  id: string;
  slug: string;
  name: string;
  city: string;
  state: string;
  type: "government" | "private" | "deemed";
  logoUrl: string | null;
  feesMin: number | null;
  feesMax: number | null;
  ratingAvg: string | null;
  ratingCount: number | null;
}

function formatFees(amount: number | null): string {
  if (!amount) return "N/A";
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`;
  }
  if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(0)}K`;
  }
  return `₹${amount}`;
}

const typeColors: Record<string, string> = {
  government: "bg-emerald-100 text-emerald-800 border-emerald-200",
  private: "bg-blue-100 text-blue-800 border-blue-200",
  deemed: "bg-purple-100 text-purple-800 border-purple-200",
};

export default function CollegeCard({
  college,
  className,
}: {
  college: CollegeCardData;
  className?: string;
}) {
  const { addCollege, removeCollege, isSelected, isFull } = useCompareStore();
  const selected = isSelected(college.id);
  const full = isFull();

  const compareData: CompareCollege = {
    id: college.id,
    slug: college.slug,
    name: college.name,
    logoUrl: college.logoUrl,
    city: college.city,
    state: college.state,
  };

  return (
    <div
      className={cn(
        "college-card group relative flex flex-col rounded-2xl border border-border/60 bg-card p-5 shadow-sm transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1",
        selected && "ring-2 ring-primary/50 border-primary/30",
        className
      )}
    >
      {/* Compare Checkbox */}
      <div className="absolute right-4 top-4 z-10">
        <Tooltip>
          <TooltipTrigger asChild>
            <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
              <Checkbox
                checked={selected}
                disabled={!selected && full}
                onCheckedChange={(checked) => {
                  if (checked) {
                    addCollege(compareData);
                  } else {
                    removeCollege(college.id);
                  }
                }}
                className="h-4 w-4"
              />
              Compare
            </label>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p className="text-xs">
              {!selected && full
                ? "Maximum 3 colleges selected for comparison"
                : selected
                ? "Remove from compare"
                : "Add to side-by-side comparison"}
            </p>
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Logo + Name */}
      <Link href={`/colleges/${college.slug}`} className="flex items-start gap-3 mb-3">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-muted/50 p-2">
          {college.logoUrl ? (
            <img
              src={college.logoUrl}
              alt={`${college.name} logo`}
              className="h-full w-full object-contain"
            />
          ) : (
            <span className="font-heading text-lg font-bold text-primary">
              {college.name.charAt(0)}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1 pr-16">
          <h3 className="font-heading text-sm font-semibold leading-tight text-foreground line-clamp-2 group-hover:text-primary transition-colors">
            {college.name}
          </h3>
          <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">
              {college.city}, {college.state}
            </span>
          </div>
        </div>
      </Link>

      {/* Type Badge */}
      <div className="mb-3">
        <Tooltip>
          <TooltipTrigger asChild>
            <Badge
              variant="outline"
              className={cn(
                "text-[10px] font-medium uppercase tracking-wider cursor-default",
                typeColors[college.type]
              )}
            >
              {college.type}
            </Badge>
          </TooltipTrigger>
          <TooltipContent side="right">
            <p className="text-xs capitalize">{college.type} Funded Institution</p>
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Rating + Fees */}
      <div className="mt-auto flex items-end justify-between pt-2 border-t border-border/40">
        <RatingStars
          rating={Number(college.ratingAvg || 0)}
          size="sm"
          showValue
          reviewCount={college.ratingCount ?? 0}
        />
        <div className="flex items-center gap-0.5 text-xs font-semibold text-foreground">
          <IndianRupee className="h-3 w-3" />
          <span>
            {formatFees(college.feesMin)} – {formatFees(college.feesMax)}
          </span>
        </div>
      </div>
    </div>
  );
}
