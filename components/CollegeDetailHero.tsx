"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import RatingStars from "@/components/RatingStars";
import { useCompareStore } from "@/lib/stores/compare-store";
import { saveCollege } from "@/lib/actions/saved";
import { MapPin, Calendar, Bookmark, GitCompareArrows, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { useTransition } from "react";

interface CollegeDetailHeroProps {
  college: {
    id: string;
    slug: string;
    name: string;
    city: string;
    state: string;
    type: "government" | "private" | "deemed";
    establishedYear: number;
    logoUrl: string | null;
    bannerUrl: string | null;
    ratingAvg: string | null;
    ratingCount: number | null;
  };
}

const typeColors: Record<string, string> = {
  government: "bg-emerald-100 text-emerald-800",
  private: "bg-blue-100 text-blue-800",
  deemed: "bg-purple-100 text-purple-800",
};

export default function CollegeDetailHero({ college }: CollegeDetailHeroProps) {
  const { addCollege, isSelected } = useCompareStore();
  const [isPending, startTransition] = useTransition();
  const selected = isSelected(college.id);

  const handleSave = () => {
    startTransition(async () => {
      const result = await saveCollege(college.id);
      if (result.redirect) {
        window.location.href = `/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`;
        return;
      }
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("College saved!");
      }
    });
  };

  const handleCompare = () => {
    addCollege({
      id: college.id,
      slug: college.slug,
      name: college.name,
      logoUrl: college.logoUrl,
      city: college.city,
      state: college.state,
    });
    toast.success("Added to compare");
  };

  return (
    <div className="relative">
      {/* Banner */}
      <div className="h-48 sm:h-64 lg:h-72 w-full bg-gradient-to-br from-primary/20 via-primary/10 to-electric/10 overflow-hidden">
        {college.bannerUrl && (
          <img
            src={college.bannerUrl}
            alt=""
            className="h-full w-full object-cover opacity-60"
          />
        )}
      </div>

      {/* Content Overlay */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative -mt-16 flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-6 pb-6">
          {/* Logo */}
          <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border-4 border-background bg-card shadow-lg p-3">
            {college.logoUrl ? (
              <img
                src={college.logoUrl}
                alt={`${college.name} logo`}
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="font-heading text-3xl font-bold text-primary">
                {college.name.charAt(0)}
              </span>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <Badge
                variant="outline"
                className={typeColors[college.type]}
              >
                {college.type}
              </Badge>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                Est. {college.establishedYear}
              </span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight">
              {college.name}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {college.city}, {college.state}
              </span>
              <RatingStars
                rating={Number(college.ratingAvg || 0)}
                size="md"
                showValue
                reviewCount={college.ratingCount ?? 0}
              />
            </div>
          </div>

          {/* CTAs */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSave}
              disabled={isPending}
              className="gap-1.5"
            >
              <Bookmark className="h-4 w-4" />
              Save
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCompare}
              disabled={selected}
              className="gap-1.5"
            >
              <GitCompareArrows className="h-4 w-4" />
              {selected ? "Added" : "Compare"}
            </Button>
            <Button size="sm" className="gap-1.5">
              <ExternalLink className="h-4 w-4" />
              Apply Now
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
