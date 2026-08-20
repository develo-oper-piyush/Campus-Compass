import Link from "next/link";
import { auth } from "@/auth";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Bookmark, GitCompareArrows, MessageSquare, User } from "lucide-react";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <>
      <Header user={session?.user} />
      <main className="flex-1 bg-muted/20">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* User Welcome Banner */}
          <div className="mb-8 rounded-2xl border border-border/60 bg-card p-6 shadow-sm flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary font-bold text-xl font-heading">
              {session?.user?.name?.charAt(0) || "U"}
            </div>
            <div>
              <h1 className="font-heading text-xl font-bold">
                Welcome back, {session?.user?.name || "Student"}
              </h1>
              <p className="text-xs text-muted-foreground">
                {session?.user?.email} • Role: <span className="capitalize font-medium text-foreground">{session?.user?.role || "Student"}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-8">
            {/* Sidebar Navigation */}
            <aside className="w-full md:w-64 shrink-0">
              <nav className="space-y-1 rounded-2xl border border-border/60 bg-card p-3 shadow-sm">
                <Link
                  href="/dashboard/saved-colleges"
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                >
                  <Bookmark className="h-4 w-4" />
                  Saved Colleges
                </Link>
                <Link
                  href="/dashboard/saved-comparisons"
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                >
                  <GitCompareArrows className="h-4 w-4" />
                  Saved Comparisons
                </Link>
                <Link
                  href="/dashboard/my-reviews"
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                >
                  <MessageSquare className="h-4 w-4" />
                  My Reviews
                </Link>
              </nav>
            </aside>

            {/* Dashboard Content */}
            <div className="flex-1 min-w-0">{children}</div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
