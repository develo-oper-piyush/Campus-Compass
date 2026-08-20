"use client";

import { useState } from "react";
import RatingStars from "@/components/RatingStars";
import ReviewForm from "@/components/ReviewForm";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ThumbsUp, ThumbsDown, MessageSquarePlus, User } from "lucide-react";

interface ReviewItem {
  id: string;
  rating: number;
  title: string;
  content: string | null;
  pros: string | null;
  cons: string | null;
  courseStudied: string | null;
  graduationYear: number | null;
  createdAt: Date;
  userName: string;
}

interface ReviewListProps {
  reviews: ReviewItem[];
  ratingHistogram: Record<number, number>;
  collegeId: string;
  ratingAvg: number;
  ratingCount: number;
}

export default function ReviewList({
  reviews,
  ratingHistogram,
  collegeId,
  ratingAvg,
  ratingCount,
}: ReviewListProps) {
  const [sortBy, setSortBy] = useState<"newest" | "highest" | "lowest">("newest");
  const [dialogOpen, setDialogOpen] = useState(false);

  const sortedReviews = [...reviews].sort((a, b) => {
    if (sortBy === "highest") return b.rating - a.rating;
    if (sortBy === "lowest") return a.rating - b.rating;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="space-y-8">
      {/* Rating summary & Histogram header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 rounded-2xl border border-border/60 bg-card p-6">
        {/* Left: Rating big display */}
        <div className="flex flex-col items-center justify-center text-center border-b md:border-b-0 md:border-r border-border/40 pb-6 md:pb-0 md:pr-6">
          <div className="text-4xl font-extrabold font-heading text-primary">
            {ratingAvg.toFixed(1)}
          </div>
          <RatingStars rating={ratingAvg} size="lg" className="my-2" />
          <p className="text-xs text-muted-foreground">
            Based on {ratingCount} verified {ratingCount === 1 ? "review" : "reviews"}
          </p>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="mt-4 gap-1.5">
                <MessageSquarePlus className="h-4 w-4" />
                Write a Review
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="font-heading">Student Review</DialogTitle>
              </DialogHeader>
              <ReviewForm collegeId={collegeId} onSuccess={() => setDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        {/* Right: Histogram */}
        <div className="md:col-span-2 flex flex-col justify-center space-y-2.5">
          {[5, 4, 3, 2, 1].map((star) => {
            const countForStar = ratingHistogram[star] || 0;
            const percentage = ratingCount > 0 ? (countForStar / ratingCount) * 100 : 0;
            return (
              <Tooltip key={star}>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-3 text-xs cursor-pointer group">
                    <span className="w-12 font-medium shrink-0 flex items-center gap-1 group-hover:text-primary transition-colors">
                      {star} Star
                    </span>
                    <div className="flex-1">
                      <Progress value={percentage} className="h-2.5" />
                    </div>
                    <span className="w-8 text-right text-muted-foreground shrink-0 font-mono">
                      {countForStar}
                    </span>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="top">
                  <p className="text-xs">{countForStar} reviews ({percentage.toFixed(0)}%)</p>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </div>

      {/* Sort controls */}
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-semibold text-base">All Reviews</h3>
        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground mr-1">Sort by:</span>
          {(["newest", "highest", "lowest"] as const).map((mode) => (
            <Badge
              key={mode}
              variant={sortBy === mode ? "default" : "outline"}
              className="cursor-pointer capitalize text-xs"
              onClick={() => setSortBy(mode)}
            >
              {mode}
            </Badge>
          ))}
        </div>
      </div>

      {/* Review cards */}
      <div className="space-y-4">
        {sortedReviews.map((rev) => (
          <div key={rev.id} className="rounded-xl border border-border/60 bg-card p-5 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">
                  {rev.userName?.charAt(0) || <User className="h-4 w-4" />}
                </div>
                <div>
                  <h4 className="font-semibold text-sm">{rev.userName}</h4>
                  <p className="text-xs text-muted-foreground">
                    {rev.courseStudied || "Student"} {rev.graduationYear ? `• Class of ${rev.graduationYear}` : ""}
                  </p>
                </div>
              </div>
              <span className="text-xs text-muted-foreground">
                {new Date(rev.createdAt).toLocaleDateString("en-IN", {
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <RatingStars rating={rev.rating} size="sm" />
                <h5 className="font-heading font-semibold text-sm">{rev.title}</h5>
              </div>
              {rev.content && (
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {rev.content}
                </p>
              )}
            </div>

            {/* Pros & Cons */}
            {(rev.pros || rev.cons) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                {rev.pros && (
                  <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-800 dark:text-emerald-300">
                    <span className="font-semibold flex items-center gap-1 mb-1">
                      <ThumbsUp className="h-3 w-3" /> Pros
                    </span>
                    {rev.pros}
                  </div>
                )}
                {rev.cons && (
                  <div className="rounded-lg bg-rose-500/10 p-3 text-rose-800 dark:text-rose-300">
                    <span className="font-semibold flex items-center gap-1 mb-1">
                      <ThumbsDown className="h-3 w-3" /> Cons
                    </span>
                    {rev.cons}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {sortedReviews.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-8">
            No reviews yet. Be the first student to review this college!
          </p>
        )}
      </div>
    </div>
  );
}
