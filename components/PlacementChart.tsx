"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Badge } from "@/components/ui/badge";

interface Placement {
  id: string;
  year: number;
  avgPackageLpa: string | null;
  highestPackageLpa: string | null;
  placementPercentage: string | null;
  topRecruiters: string[] | null;
}

export default function PlacementChart({
  placements,
}: {
  placements: Placement[];
}) {
  if (placements.length === 0) {
    return (
      <p className="text-center text-sm text-muted-foreground py-8">
        No placement data available yet.
      </p>
    );
  }

  const chartData = placements
    .sort((a, b) => a.year - b.year)
    .map((p) => ({
      year: p.year.toString(),
      "Avg Package (LPA)": Number(p.avgPackageLpa) || 0,
      "Highest Package (LPA)": Number(p.highestPackageLpa) || 0,
      "Placement %": Number(p.placementPercentage) || 0,
    }));

  // Collect all unique recruiters
  const allRecruiters = [
    ...new Set(placements.flatMap((p) => p.topRecruiters || [])),
  ];

  return (
    <div className="space-y-8">
      {/* Chart */}
      <div className="rounded-2xl border border-border/60 bg-card p-6">
        <h3 className="font-heading font-semibold text-sm mb-4">
          Year-over-Year Placement Trends
        </h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="year"
                tick={{ fontSize: 12 }}
                stroke="hsl(var(--muted-foreground))"
              />
              <YAxis
                tick={{ fontSize: 12 }}
                stroke="hsl(var(--muted-foreground))"
              />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar
                dataKey="Avg Package (LPA)"
                fill="oklch(0.55 0.20 265)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="Highest Package (LPA)"
                fill="oklch(0.62 0.22 255)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {placements.slice(0, 1).map((p) => (
          <div key={p.id} className="space-y-4">
            <div className="rounded-xl border border-border/60 bg-card p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">
                Avg Package ({p.year})
              </p>
              <p className="text-2xl font-bold font-heading text-primary">
                ₹{Number(p.avgPackageLpa).toFixed(1)}L
              </p>
            </div>
            <div className="rounded-xl border border-border/60 bg-card p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">
                Highest Package ({p.year})
              </p>
              <p className="text-2xl font-bold font-heading text-primary">
                ₹{Number(p.highestPackageLpa).toFixed(1)}L
              </p>
            </div>
            <div className="rounded-xl border border-border/60 bg-card p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">
                Placement Rate ({p.year})
              </p>
              <p className="text-2xl font-bold font-heading text-success">
                {Number(p.placementPercentage).toFixed(0)}%
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Top Recruiters */}
      {allRecruiters.length > 0 && (
        <div>
          <h3 className="font-heading font-semibold text-sm mb-3">
            Top Recruiters
          </h3>
          <div className="flex flex-wrap gap-2">
            {allRecruiters.map((recruiter) => (
              <Badge key={recruiter} variant="secondary" className="text-xs">
                {recruiter}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
