import type { Metadata } from "next";
import Link from "next/link";
import { getSavedComparisons } from "@/lib/actions/saved";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Trash2 } from "lucide-react";
import SavedComparisonCard from "./SavedComparisonCard";

export const metadata: Metadata = {
  title: "Saved Comparisons",
};

export default async function SavedComparisonsPage() {
  const comparisons = await getSavedComparisons();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-xl font-bold">Saved Comparisons</h2>
        <p className="text-sm text-muted-foreground">
          Comparisons you have saved to review later.
        </p>
      </div>

      {comparisons.length > 0 ? (
        <div className="space-y-4">
          {comparisons.map((comp) => (
            <SavedComparisonCard key={comp.id} comparison={comp} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border/60 bg-card p-12 text-center space-y-3">
          <div className="text-4xl">⚖️</div>
          <h3 className="font-heading text-base font-semibold">No saved comparisons</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            Compare 2 or 3 colleges and click &quot;Save this comparison&quot; on the compare page to access it here anytime.
          </p>
          <Button asChild className="mt-2">
            <Link href="/compare">Compare Colleges</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
