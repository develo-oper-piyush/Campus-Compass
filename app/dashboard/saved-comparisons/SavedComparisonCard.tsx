"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Trash2 } from "lucide-react";
import { deleteComparison } from "@/lib/actions/saved";
import { toast } from "sonner";

interface SavedComparisonCardProps {
  comparison: {
    id: string;
    name: string;
    colleges: Array<{
      id: string;
      slug: string;
      name: string;
      logoUrl: string | null;
      city: string;
      state: string;
    }>;
  };
}

export default function SavedComparisonCard({ comparison }: SavedComparisonCardProps) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deleteComparison(comparison.id);
      if (res.error) toast.error(res.error);
      else toast.success("Comparison deleted");
    });
  };

  const compareUrl = `/compare?colleges=${comparison.colleges.map((c) => c.slug).join(",")}`;

  return (
    <div className="rounded-2xl border border-border/60 bg-card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
      <div className="space-y-2">
        <h3 className="font-heading font-semibold text-base">{comparison.name}</h3>
        <div className="flex flex-wrap items-center gap-2">
          {comparison.colleges.map((c) => (
            <div key={c.id} className="flex items-center gap-1.5 rounded-lg border border-border/60 bg-muted/40 px-2.5 py-1 text-xs">
              <span className="font-medium">{c.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Button variant="ghost" size="icon" onClick={handleDelete} disabled={isPending} className="text-muted-foreground hover:text-destructive">
          <Trash2 className="h-4 w-4" />
        </Button>
        <Button size="sm" asChild className="gap-1.5">
          <Link href={compareUrl}>
            View Comparison <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
