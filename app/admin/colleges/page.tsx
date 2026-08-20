import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getPendingColleges } from "@/lib/actions/admin";
import PendingCollegeCard from "./PendingCollegeCard";
import { auth } from "@/auth";

export const metadata: Metadata = {
  title: "Admin - College Approval",
};

export default async function AdminCollegesPage() {
  const session = await auth();
  const pendingColleges = await getPendingColleges();

  return (
    <>
      <Header user={session?.user} />
      <main className="flex-1 bg-muted/20 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight">Admin - Pending Colleges</h1>
            <p className="text-sm text-muted-foreground">
              Review and approve or reject newly submitted colleges.
            </p>
          </div>

          {pendingColleges.length > 0 ? (
            <div className="space-y-4">
              {pendingColleges.map((college) => (
                <PendingCollegeCard key={college.id} college={college} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-border/60 bg-card p-12 text-center space-y-3 shadow-sm">
              <div className="text-4xl">✅</div>
              <h3 className="font-heading text-base font-semibold">No pending approvals</h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                All submitted colleges have been processed.
              </p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
