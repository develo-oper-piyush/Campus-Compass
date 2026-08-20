"use client";

import React, { type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MarqueeProps {
  children: ReactNode;
  className?: string;
  reverse?: boolean;
  pauseOnHover?: boolean;
  speedSeconds?: number;
}

export default function Marquee({
  children,
  className,
  reverse = false,
  pauseOnHover = true,
  speedSeconds = 40,
}: MarqueeProps) {
  return (
    <div
      className={cn(
        "group relative flex overflow-hidden p-2 select-none",
        className
      )}
    >
      <div
        className={cn(
          "flex shrink-0 gap-6 min-w-full items-center animate-marquee-scroll",
          pauseOnHover && "group-hover:[animation-play-state:paused]",
          reverse && "[animation-direction:reverse]"
        )}
        style={{ animationDuration: `${speedSeconds}s` }}
      >
        {children}
        {children}
      </div>
    </div>
  );
}
