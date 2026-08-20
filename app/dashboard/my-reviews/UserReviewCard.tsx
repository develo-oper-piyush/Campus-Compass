"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import RatingStars from "@/components/RatingStars";
import { Button } from "@/components/ui/button";
import { Trash2, Edit } from "lucide-react";
import { deleteReview } from "@/lib/actions/reviews";
import { toast } from "sonner";

interface UserReviewCardProps {
  review: {
    id: string;
    rating: number;
    title: string;
    content: string | null;
    pros: string | null;
    cons: string | null;
    createdAt: Date;
    collegeName: string;
    collegeSlug: string;
  };
}

export default function UserReviewCard({ review }: UserReviewCardProps) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deleteReview(review.id);
      if (res.error) toast.error(res.error);
      else toast.success("Review deleted");
    });
  };

  return (
    <div className="rounded-2xl border border-border/60 bg-card p-5 space-y-3 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            href={`/colleges/${review.collegeSlug}`}
            className="font-heading font-bold text-base hover:text-primary transition-colors"
          >
            {review.collegeName}
          </Link>
          <div className="flex items-center gap-2 mt-1">
            <RatingStars rating={review.rating} size="sm" />
            <span className="text-xs font-semibold">{review.title}</span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDelete}
            disabled={isPending}
            className="text-muted-foreground hover:text-destructive h-8 w-8"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {review.content && (
        <p className="text-sm text-muted-foreground leading-relaxed">{review.content}</p>
      )}

      <div className="text-[10px] text-muted-foreground pt-2 border-t border-border/40">
        Posted on {new Date(review.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
      </div>
    </div>
  );
}
