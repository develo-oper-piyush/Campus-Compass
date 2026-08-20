import type { Metadata } from "next";
import { getSavedColleges } from "@/lib/actions/saved";
import CollegeCard from "@/components/CollegeCard";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Saved Colleges",
};

export default async function SavedCollegesPage() {
  const colleges = await getSavedColleges();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-xl font-bold">Saved Colleges</h2>
        <p className="text-sm text-muted-foreground">
          Colleges you have bookmarked for quick reference.
        </p>
      </div>

      {colleges.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {colleges.map((college) => (
            <CollegeCard key={college.id} college={college} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border/60 bg-card p-12 text-center space-y-3">
          <div className="text-4xl">🔖</div>
          <h3 className="font-heading text-base font-semibold">No saved colleges yet</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            Browse colleges and click the &quot;Save&quot; button on any college card or detail page to save it here.
          </p>
          <Button asChild className="mt-2">
            <Link href="/colleges">Explore Colleges</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
