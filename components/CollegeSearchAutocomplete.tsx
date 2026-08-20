"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Search, Plus } from "lucide-react";

export interface CollegeSearchResult {
  id: string;
  slug: string;
  name: string;
  city: string;
  state: string;
  logoUrl: string | null;
}

interface CollegeSearchAutocompleteProps {
  onSelect?: (college: CollegeSearchResult) => void;
  excludeSlugs?: string[];
  currentSlugs?: string[];
  placeholder?: string;
}

export default function CollegeSearchAutocomplete({
  onSelect,
  excludeSlugs = [],
  currentSlugs,
  placeholder = "Search college to add to comparison...",
}: CollegeSearchAutocompleteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CollegeSearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeExcludeSlugs = currentSlugs || excludeSlugs;

  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/colleges?search=${encodeURIComponent(query)}&limit=6`);
        const data = await res.json();
        const filtered = (data.colleges || []).filter(
          (c: CollegeSearchResult) => !activeExcludeSlugs.includes(c.slug)
        );
        setResults(filtered);
        setIsOpen(true);
      } catch (err) {
        console.error("Autocomplete search error:", err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, activeExcludeSlugs]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleCollegePick = (college: CollegeSearchResult) => {
    if (onSelect) {
      onSelect(college);
    } else if (currentSlugs) {
      const nextSlugs = [...currentSlugs, college.slug];
      router.push(`/compare?colleges=${nextSlugs.join(",")}`);
    } else {
      router.push(`/colleges/${college.slug}`);
    }
    setQuery("");
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
          className="pl-9"
        />
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 max-h-60 overflow-y-auto rounded-xl border border-border/60 bg-popover p-1 shadow-lg">
          {results.map((college) => (
            <button
              key={college.id}
              onClick={() => handleCollegePick(college)}
              className="flex w-full items-center gap-3 rounded-lg p-2.5 text-left text-sm hover:bg-accent transition-colors"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted">
                {college.logoUrl ? (
                  <img src={college.logoUrl} alt="" className="h-5 w-5 object-contain" />
                ) : (
                  <span className="font-bold text-xs text-primary">{college.name.charAt(0)}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-xs truncate">{college.name}</p>
                <p className="text-[10px] text-muted-foreground">{college.city}, {college.state}</p>
              </div>
              <Plus className="h-4 w-4 shrink-0 text-muted-foreground" />
            </button>
          ))}
        </div>
      )}

      {isOpen && results.length === 0 && !loading && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-xl border border-border/60 bg-popover p-3 text-center text-xs text-muted-foreground shadow-lg">
          No matching colleges found
        </div>
      )}
    </div>
  );
}
