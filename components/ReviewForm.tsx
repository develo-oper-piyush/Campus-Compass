"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Star } from "lucide-react";
import { submitReview } from "@/lib/actions/reviews";
import { toast } from "sonner";

interface ReviewFormProps {
  collegeId: string;
  onSuccess?: () => void;
}

export default function ReviewForm({ collegeId, onSuccess }: ReviewFormProps) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [pros, setPros] = useState("");
  const [cons, setCons] = useState("");
  const [courseStudied, setCourseStudied] = useState("");
  const [graduationYear, setGraduationYear] = useState<string>("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      toast.error("Please fill in title and content");
      return;
    }

    startTransition(async () => {
      const res = await submitReview({
        collegeId,
        rating,
        title,
        content,
        pros: pros.trim() || undefined,
        cons: cons.trim() || undefined,
        courseStudied: courseStudied.trim() || undefined,
        graduationYear: graduationYear ? parseInt(graduationYear, 10) : undefined,
      });

      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Review submitted successfully!");
        setTitle("");
        setContent("");
        setPros("");
        setCons("");
        setCourseStudied("");
        setGraduationYear("");
        if (onSuccess) onSuccess();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-border/60 bg-card p-5">
      <h3 className="font-heading font-semibold text-lg">Write a Review</h3>

      {/* Rating selector */}
      <div>
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
          Overall Rating
        </Label>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className="p-1 transition-transform hover:scale-110 focus:outline-none"
            >
              <Star
                className={`h-6 w-6 ${
                  star <= (hoverRating || rating)
                    ? "fill-amber-400 text-amber-400"
                    : "text-muted-foreground/30"
                }`}
              />
            </button>
          ))}
          <span className="ml-2 text-sm font-semibold">{rating} / 5</span>
        </div>
      </div>

      {/* Title */}
      <div>
        <Label htmlFor="review-title" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
          Review Title *
        </Label>
        <Input
          id="review-title"
          placeholder="e.g. Excellent academics with great placement record"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      {/* Course & Grad Year */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="course-studied" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
            Course Studied
          </Label>
          <Input
            id="course-studied"
            placeholder="e.g. B.Tech Computer Science"
            value={courseStudied}
            onChange={(e) => setCourseStudied(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="grad-year" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
            Graduation Year
          </Label>
          <Input
            id="grad-year"
            type="number"
            placeholder="e.g. 2024"
            value={graduationYear}
            onChange={(e) => setGraduationYear(e.target.value)}
          />
        </div>
      </div>

      {/* Content */}
      <div>
        <Label htmlFor="review-content" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
          Detailed Review *
        </Label>
        <Textarea
          id="review-content"
          placeholder="Share your experience about campus life, faculty, placements, infrastructure..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          required
        />
      </div>

      {/* Pros & Cons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="review-pros" className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mb-1">
            Pros
          </Label>
          <Textarea
            id="review-pros"
            placeholder="Key highlights and positives..."
            value={pros}
            onChange={(e) => setPros(e.target.value)}
            rows={2}
          />
        </div>
        <div>
          <Label htmlFor="review-cons" className="text-xs font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider block mb-1">
            Cons
          </Label>
          <Textarea
            id="review-cons"
            placeholder="Areas for improvement..."
            value={cons}
            onChange={(e) => setCons(e.target.value)}
            rows={2}
          />
        </div>
      </div>

      <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
        {isPending ? "Submitting..." : "Submit Review"}
      </Button>
    </form>
  );
}
