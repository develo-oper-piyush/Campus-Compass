"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, Building2 } from "lucide-react";
import { approveCollege, rejectCollege } from "@/lib/actions/admin";
import { toast } from "sonner";

interface PendingCollegeCardProps {
  college: {
    id: string;
    name: string;
    city: string;
    state: string;
    type: "government" | "private" | "deemed";
    establishedYear: number;
    description: string | null;
    createdAt: Date;
    submitter?: {
      name: string;
      email: string;
    } | null;
  };
}

export default function PendingCollegeCard({ college }: PendingCollegeCardProps) {
  const [isPending, startTransition] = useTransition();

  const handleApprove = () => {
    startTransition(async () => {
      const res = await approveCollege(college.id);
      if (res.error) toast.error(res.error);
      else toast.success(`Approved ${college.name}`);
    });
  };

  const handleReject = () => {
    startTransition(async () => {
      const res = await rejectCollege(college.id);
      if (res.error) toast.error(res.error);
      else toast.error(`Rejected ${college.name}`);
    });
  };

  return (
    <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline" className="capitalize">{college.type}</Badge>
            <span className="text-xs text-muted-foreground">Est. {college.establishedYear}</span>
          </div>
          <h3 className="font-heading font-bold text-lg">{college.name}</h3>
          <p className="text-xs text-muted-foreground">{college.city}, {college.state}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={handleReject}
            disabled={isPending}
            className="text-destructive hover:bg-destructive/10 gap-1"
          >
            <X className="h-4 w-4" /> Reject
          </Button>
          <Button
            size="sm"
            onClick={handleApprove}
            disabled={isPending}
            className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
          >
            <Check className="h-4 w-4" /> Approve
          </Button>
        </div>
      </div>

      {college.description && (
        <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
          {college.description}
        </p>
      )}

      <div className="text-xs text-muted-foreground pt-3 border-t border-border/40 flex justify-between">
        <span>Submitted by: {college.submitter?.name || "College Admin"} ({college.submitter?.email || "N/A"})</span>
        <span>Submitted on {new Date(college.createdAt).toLocaleDateString()}</span>
      </div>
    </div>
  );
}
