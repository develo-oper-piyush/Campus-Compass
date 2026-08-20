"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SlidersHorizontal, Search, X } from "lucide-react";

const STATES = [
  "Maharashtra",
  "Delhi",
  "Tamil Nadu",
  "Karnataka",
  "Rajasthan",
  "Gujarat",
  "West Bengal",
  "Telangana",
];

const COLLEGE_TYPES = ["government", "private", "deemed"] as const;
const RATING_OPTIONS = [
  { label: "4+ Stars", value: "4" },
  { label: "3+ Stars", value: "3" },
  { label: "2+ Stars", value: "2" },
];

interface FilterSidebarProps {
  totalCount?: number;
}

export default function FilterSidebar({ totalCount }: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [searchInput, setSearchInput] = useState(
    searchParams.get("search") || ""
  );
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(
    null
  );

  const currentStates = searchParams.getAll("state");
  const currentTypes = searchParams.getAll("type");
  const currentRating = searchParams.get("minRating") || "";
  const currentFeeMin = Number(searchParams.get("feeMin")) || 0;
  const currentFeeMax = Number(searchParams.get("feeMax")) || 3000000;

  const updateParams = useCallback(
    (updates: Record<string, string | string[] | null>) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        params.delete(key);
        if (value === null) return;
        if (Array.isArray(value)) {
          value.forEach((v) => params.append(key, v));
        } else if (value) {
          params.set(key, value);
        }
      });

      // Reset page when filters change
      params.delete("page");
      params.delete("cursor");

      startTransition(() => {
        router.push(`/colleges?${params.toString()}`, { scroll: false });
      });
    },
    [router, searchParams, startTransition]
  );

  const handleSearch = useCallback(
    (value: string) => {
      setSearchInput(value);
      if (searchTimeout) clearTimeout(searchTimeout);
      const timeout = setTimeout(() => {
        updateParams({ search: value || null });
      }, 400);
      setSearchTimeout(timeout);
    },
    [updateParams, searchTimeout]
  );

  const toggleState = (state: string) => {
    const next = currentStates.includes(state)
      ? currentStates.filter((s) => s !== state)
      : [...currentStates, state];
    updateParams({ state: next.length ? next : null });
  };

  const toggleType = (type: string) => {
    const next = currentTypes.includes(type)
      ? currentTypes.filter((t) => t !== type)
      : [...currentTypes, type];
    updateParams({ type: next.length ? next : null });
  };

  const clearAllFilters = () => {
    setSearchInput("");
    router.push("/colleges");
  };

  const hasActiveFilters =
    currentStates.length > 0 ||
    currentTypes.length > 0 ||
    currentRating ||
    searchInput ||
    currentFeeMin > 0 ||
    currentFeeMax < 3000000;

  const filterContent = (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
          Search
        </Label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="College name or city..."
            value={searchInput}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* State */}
      <div>
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
          Location (State)
        </Label>
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {STATES.map((state) => (
            <label
              key={state}
              className="flex items-center gap-2 cursor-pointer text-sm"
            >
              <Checkbox
                checked={currentStates.includes(state)}
                onCheckedChange={() => toggleState(state)}
                className="h-4 w-4"
              />
              {state}
            </label>
          ))}
        </div>
      </div>

      {/* Type */}
      <div>
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
          College Type
        </Label>
        <div className="space-y-2">
          {COLLEGE_TYPES.map((type) => (
            <label
              key={type}
              className="flex items-center gap-2 cursor-pointer text-sm capitalize"
            >
              <Checkbox
                checked={currentTypes.includes(type)}
                onCheckedChange={() => toggleType(type)}
                className="h-4 w-4"
              />
              {type}
            </label>
          ))}
        </div>
      </div>

      {/* Fee Range */}
      <div>
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
          Annual Fee Range
        </Label>
        <Slider
          min={0}
          max={3000000}
          step={50000}
          value={[currentFeeMin, currentFeeMax]}
          onValueChange={([min, max]) => {
            updateParams({
              feeMin: min > 0 ? String(min) : null,
              feeMax: max < 3000000 ? String(max) : null,
            });
          }}
          className="mt-3"
        />
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>₹{(currentFeeMin / 100000).toFixed(1)}L</span>
          <span>₹{(currentFeeMax / 100000).toFixed(1)}L</span>
        </div>
      </div>

      {/* Rating */}
      <div>
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
          Minimum Rating
        </Label>
        <div className="flex flex-wrap gap-2">
          {RATING_OPTIONS.map((opt) => (
            <Badge
              key={opt.value}
              variant={currentRating === opt.value ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() =>
                updateParams({
                  minRating: currentRating === opt.value ? null : opt.value,
                })
              }
            >
              {opt.label}
            </Badge>
          ))}
        </div>
      </div>

      {/* Clear All */}
      {hasActiveFilters && (
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={clearAllFilters}
        >
          <X className="mr-2 h-3 w-3" />
          Clear All Filters
        </Button>
      )}

      {totalCount !== undefined && (
        <p className="text-xs text-muted-foreground text-center">
          {totalCount} college{totalCount !== 1 ? "s" : ""} found
        </p>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-20 rounded-2xl border border-border/60 bg-card p-5">
          <h2 className="font-heading font-semibold text-sm mb-4 flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {isPending && (
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            )}
          </h2>
          {filterContent}
        </div>
      </aside>

      {/* Mobile Bottom Sheet */}
      <div className="lg:hidden fixed bottom-20 right-4 z-40">
        <Sheet>
          <SheetTrigger asChild>
            <Button
              size="lg"
              className="rounded-full shadow-lg shadow-primary/20 h-14 w-14"
            >
              <SlidersHorizontal className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-2xl">
            <SheetHeader>
              <SheetTitle className="font-heading">Filters</SheetTitle>
            </SheetHeader>
            <div className="mt-4 pb-8">{filterContent}</div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
