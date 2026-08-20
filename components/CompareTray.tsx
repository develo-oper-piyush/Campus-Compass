"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useCompareStore } from "@/lib/stores/compare-store";
import { X, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function CompareTray() {
  const { selectedColleges, removeCollege, clearAll } = useCompareStore();

  if (selectedColleges.length === 0) return null;

  const compareUrl = `/compare?colleges=${selectedColleges.map((c) => c.slug).join(",")}`;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/60 bg-card/95 backdrop-blur-xl shadow-2xl shadow-black/10 animate-in slide-in-from-bottom-full duration-300">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground hidden sm:block">
          Compare ({selectedColleges.length}/3)
        </span>

        <div className="flex flex-1 items-center gap-2 overflow-x-auto">
          {selectedColleges.map((college) => (
            <div
              key={college.id}
              className={cn(
                "flex items-center gap-2 rounded-xl border border-border/60 bg-muted/50 px-3 py-1.5 text-sm shrink-0"
              )}
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10">
                {college.logoUrl ? (
                  <img
                    src={college.logoUrl}
                    alt=""
                    className="h-4 w-4 object-contain"
                  />
                ) : (
                  <span className="text-[10px] font-bold text-primary">
                    {college.name.charAt(0)}
                  </span>
                )}
              </div>
              <span className="max-w-[120px] truncate text-xs font-medium">
                {college.name}
              </span>
              <button
                onClick={() => removeCollege(college.id)}
                className="rounded-full p-0.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAll}
            className="text-xs text-muted-foreground"
          >
            Clear
          </Button>
          <Button size="sm" asChild className="gap-1.5">
            <Link href={compareUrl}>
              Compare Now
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
