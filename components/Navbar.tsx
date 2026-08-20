"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

export default function Navbar() {
  const pathname = usePathname()

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/30 dark:bg-black/30 backdrop-blur-lg border-b border-white/10 dark:border-gray-800 shadow-lg transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <div className="flex items-center">
          <Link href="/" className="text-2xl font-bold text-slate-400">
            MyPortfolio
          </Link>
        </div>
        <div className="flex space-x-6">
          <Link
            href="/"
            className={cn(
              "text-foreground hover:text-slate-200 transition-colors duration-200",
              pathname === "/" && "font-semibold text-slate-400",
            )}
          >
            Home
          </Link>
          <Link
            href="/my-pages"
            className={cn(
              "text-foreground hover:text-slate-200 transition-colors duration-200",
              pathname === "/my-pages" && "font-semibold text-slate-400",
            )}
          >
            My Pages
          </Link>
        </div>
      </div>
    </nav>
  )
}
