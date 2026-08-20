"use client";

import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import RatingStars from "@/components/RatingStars";
import { X, Bookmark, IndianRupee, MapPin, Trophy } from "lucide-react";
import { saveComparison } from "@/lib/actions/saved";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface FullCollegeComparisonData {
  id: string;
  slug: string;
  name: string;
  city: string;
  state: string;
  type: "government" | "private" | "deemed";
  establishedYear: number;
  logoUrl: string | null;
  feesMin: number | null;
  feesMax: number | null;
  ratingAvg: string | null;
  ratingCount: number | null;
  courses: Array<{ name: string; feesTotal: number | null }>;
  latestPlacement?: {
    avgPackageLpa: string | null;
    highestPackageLpa: string | null;
    placementPercentage: string | null;
    topRecruiters: string[] | null;
  };
}

interface CompareTableProps {
  colleges: FullCollegeComparisonData[];
}

export default function CompareTable({ colleges }: CompareTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [saveName, setSaveName] = useState("");
  const [showSaveInput, setShowSaveInput] = useState(false);

  if (colleges.length === 0) {
    return (
      <div className="text-center py-16">
        <h3 className="font-heading font-semibold text-lg mb-2">No colleges selected</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Select colleges from the listing page or search above to compare them side by side.
        </p>
        <Button asChild>
          <Link href="/colleges">Explore Colleges</Link>
        </Button>
      </div>
    );
  }

  const removeCollege = (slugToRemove: string) => {
    const nextSlugs = colleges.filter((c) => c.slug !== slugToRemove).map((c) => c.slug);
    if (nextSlugs.length > 0) {
      router.push(`/compare?colleges=${nextSlugs.join(",")}`);
    } else {
      router.push("/compare");
    }
  };

  const handleSaveComparison = () => {
    startTransition(async () => {
      const slugs = colleges.map((c) => c.slug);
      const res = await saveComparison(slugs, saveName.trim() || undefined);
      if (res.redirect) {
        window.location.href = `/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`;
        return;
      }
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Comparison saved to your dashboard!");
        setShowSaveInput(false);
      }
    });
  };

  // Find bests per category
  const lowestFeesId = colleges.reduce((prev, curr) => {
    const prevFee = prev.feesMin ?? Infinity;
    const currFee = curr.feesMin ?? Infinity;
    return currFee < prevFee ? curr : prev;
  }, colleges[0])?.id;

  const highestRatingId = colleges.reduce((prev, curr) => {
    const prevRating = Number(prev.ratingAvg || 0);
    const currRating = Number(curr.ratingAvg || 0);
    return currRating > prevRating ? curr : prev;
  }, colleges[0])?.id;

  const highestPlacementId = colleges.reduce((prev, curr) => {
    const prevPkg = Number(prev.latestPlacement?.avgPackageLpa || 0);
    const currPkg = Number(curr.latestPlacement?.avgPackageLpa || 0);
    return currPkg > prevPkg ? curr : prev;
  }, colleges[0])?.id;

  function formatFees(amount: number | null): string {
    if (!amount) return "N/A";
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
    return `₹${amount}`;
  }

  return (
    <div className="space-y-6">
      {/* Save Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border/60 bg-card p-4">
        <p className="text-sm font-medium">
          Comparing <span className="font-bold text-primary">{colleges.length}</span> colleges
        </p>

        <div className="flex items-center gap-2">
          {showSaveInput ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Comparison name..."
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              />
              <Button size="sm" onClick={handleSaveComparison} disabled={isPending}>
                {isPending ? "Saving..." : "Save"}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setShowSaveInput(false)}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSaveInput(true)}
              className="gap-1.5"
            >
              <Bookmark className="h-4 w-4" /> Save this Comparison
            </Button>
          )}
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto rounded-2xl border border-border/60 bg-card shadow-sm">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-border/60">
              <th className="w-48 min-w-[180px] p-4 bg-muted/30 sticky left-0 font-heading font-bold z-10">
                Criteria
              </th>
              {colleges.map((college) => (
                <th key={college.id} className="min-w-[220px] p-4 font-heading align-top">
                  <div className="relative pt-4">
                    <button
                      onClick={() => removeCollege(college.slug)}
                      className="absolute right-0 top-0 rounded-full p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                      title="Remove from comparison"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted p-1">
                        {college.logoUrl ? (
                          <img src={college.logoUrl} alt="" className="h-full w-full object-contain" />
                        ) : (
                          <span className="font-bold text-primary">{college.name.charAt(0)}</span>
                        )}
                      </div>
                      <div>
                        <Link
                          href={`/colleges/${college.slug}`}
                          className="font-bold text-sm hover:text-primary transition-colors line-clamp-2"
                        >
                          {college.name}
                        </Link>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {college.city}, {college.state}
                        </p>
                      </div>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {/* Type */}
            <tr>
              <td className="p-4 bg-muted/30 sticky left-0 font-medium text-xs text-muted-foreground uppercase tracking-wider z-10">
                Type
              </td>
              {colleges.map((c) => (
                <td key={c.id} className="p-4">
                  <Badge variant="outline" className="capitalize">
                    {c.type}
                  </Badge>
                </td>
              ))}
            </tr>

            {/* Established */}
            <tr>
              <td className="p-4 bg-muted/30 sticky left-0 font-medium text-xs text-muted-foreground uppercase tracking-wider z-10">
                Established Year
              </td>
              {colleges.map((c) => (
                <td key={c.id} className="p-4 font-semibold">
                  {c.establishedYear}
                </td>
              ))}
            </tr>

            {/* Fees Range */}
            <tr>
              <td className="p-4 bg-muted/30 sticky left-0 font-medium text-xs text-muted-foreground uppercase tracking-wider z-10">
                Annual Fee Range
              </td>
              {colleges.map((c) => {
                const isBest = c.id === lowestFeesId && colleges.length > 1;
                return (
                  <td key={c.id} className={cn("p-4", isBest && "bg-emerald-500/10")}>
                    <div className="flex items-center gap-1 font-semibold">
                      <IndianRupee className="h-3.5 w-3.5" />
                      {formatFees(c.feesMin)} - {formatFees(c.feesMax)}
                    </div>
                    {isBest && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mt-1 cursor-help">
                            <Trophy className="h-3 w-3" /> Lowest Fees
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="bottom">
                          <p className="text-xs">Lowest minimum annual fees among compared institutions</p>
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </td>
                );
              })}
            </tr>

            {/* Rating */}
            <tr>
              <td className="p-4 bg-muted/30 sticky left-0 font-medium text-xs text-muted-foreground uppercase tracking-wider z-10">
                Rating
              </td>
              {colleges.map((c) => {
                const isBest = c.id === highestRatingId && colleges.length > 1;
                return (
                  <td key={c.id} className={cn("p-4", isBest && "bg-amber-500/10")}>
                    <RatingStars
                      rating={Number(c.ratingAvg || 0)}
                      showValue
                      reviewCount={c.ratingCount ?? 0}
                      size="sm"
                    />
                    {isBest && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 dark:text-amber-400 mt-1 cursor-help">
                            <Trophy className="h-3 w-3" /> Highest Rated
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="bottom">
                          <p className="text-xs">Highest student rating average among compared institutions</p>
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </td>
                );
              })}
            </tr>

            {/* Avg Placement Package */}
            <tr>
              <td className="p-4 bg-muted/30 sticky left-0 font-medium text-xs text-muted-foreground uppercase tracking-wider z-10">
                Avg Placement Package
              </td>
              {colleges.map((c) => {
                const isBest = c.id === highestPlacementId && colleges.length > 1;
                const avgPkg = c.latestPlacement?.avgPackageLpa;
                return (
                  <td key={c.id} className={cn("p-4", isBest && "bg-blue-500/10")}>
                    <span className="font-semibold">
                      {avgPkg ? `₹${Number(avgPkg).toFixed(1)} LPA` : "N/A"}
                    </span>
                    {isBest && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 dark:text-blue-400 mt-1 block cursor-help">
                            <Trophy className="h-3 w-3" /> Top Avg Placement
                          </div>
                        </TooltipTrigger>
                        <TooltipContent side="bottom">
                          <p className="text-xs">Highest average placement package among compared institutions</p>
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </td>
                );
              })}
            </tr>

            {/* Highest Package */}
            <tr>
              <td className="p-4 bg-muted/30 sticky left-0 font-medium text-xs text-muted-foreground uppercase tracking-wider z-10">
                Highest Package
              </td>
              {colleges.map((c) => {
                const highestPkg = c.latestPlacement?.highestPackageLpa;
                return (
                  <td key={c.id} className="p-4 font-semibold">
                    {highestPkg ? `₹${Number(highestPkg).toFixed(1)} LPA` : "N/A"}
                  </td>
                );
              })}
            </tr>

            {/* Placement Rate */}
            <tr>
              <td className="p-4 bg-muted/30 sticky left-0 font-medium text-xs text-muted-foreground uppercase tracking-wider z-10">
                Placement Rate
              </td>
              {colleges.map((c) => {
                const rate = c.latestPlacement?.placementPercentage;
                return (
                  <td key={c.id} className="p-4 font-semibold">
                    {rate ? `${Number(rate).toFixed(0)}%` : "N/A"}
                  </td>
                );
              })}
            </tr>

            {/* Top Recruiters */}
            <tr>
              <td className="p-4 bg-muted/30 sticky left-0 font-medium text-xs text-muted-foreground uppercase tracking-wider z-10">
                Top Recruiters
              </td>
              {colleges.map((c) => {
                const recruiters = c.latestPlacement?.topRecruiters || [];
                return (
                  <td key={c.id} className="p-4">
                    <div className="flex flex-wrap gap-1">
                      {recruiters.length > 0 ? (
                        recruiters.map((r) => (
                          <Badge key={r} variant="secondary" className="text-[10px]">
                            {r}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-muted-foreground text-xs">N/A</span>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Top Courses */}
            <tr>
              <td className="p-4 bg-muted/30 sticky left-0 font-medium text-xs text-muted-foreground uppercase tracking-wider z-10">
                Top Courses
              </td>
              {colleges.map((c) => (
                <td key={c.id} className="p-4">
                  <ul className="space-y-1 text-xs">
                    {c.courses.slice(0, 3).map((crs, i) => (
                      <li key={i} className="truncate">
                        • {crs.name}
                      </li>
                    ))}
                  </ul>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
