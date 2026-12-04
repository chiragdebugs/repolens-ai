"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "next-themes";
import { BrandMark } from "./BrandMark";
import { GithubIcon } from "./icons";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [isOpen, setIsOpen] = React.useState(false);
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();
  const isAnalyzeRoute = pathname === "/report";

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-border bg-background/92 backdrop-blur-sm">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e397e] dark:focus-visible:ring-[#c2b0dc]"
          >
            <BrandMark className="w-6.5 h-6.5 text-foreground transition-transform duration-200 group-hover:scale-[1.03]" />
            <span className="font-semibold text-[14px] tracking-tight uppercase text-foreground">
              RepoLens
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] px-1.5 py-0.5 border border-border text-muted-foreground">
              AI
            </span>
          </Link>

          <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em] text-muted-foreground pl-3.5 border-l border-border">
            <span>Workspace</span>
          </div>
        </div>

        {/* Desktop Minimal Editorial Nav */}
        <nav
          aria-label="Workspace navigation"
          className="hidden md:flex items-center gap-6 text-[13px] font-medium text-muted-foreground"
        >
          <Link
            href="/"
            className="py-1 hover:text-foreground transition-colors"
          >
            Overview
          </Link>
          <Link
            href="/report"
            className={cn(
              "py-1 transition-colors relative",
              isAnalyzeRoute
                ? "text-foreground after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:bg-foreground"
                : "hover:text-foreground"
            )}
          >
            Analyze Repository
          </Link>
          <Link
            href="/report#recent"
            className="py-1 hover:text-foreground transition-colors"
          >
            Recent Reports
          </Link>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2">
          <Link
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="w-9 h-9 border border-transparent hover:border-border flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            aria-label="GitHub"
          >
            <GithubIcon className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="w-9 h-9 border border-border bg-card text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors cursor-pointer"
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
          >
            {isDark ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <Link
            href="/report"
            className="ml-1.5 px-4 py-2 bg-foreground hover:bg-[#4e397e] dark:hover:bg-[#c2b0dc] text-background hover:text-white dark:hover:text-[#171412] text-[12px] font-mono uppercase tracking-[0.12em] font-medium transition-colors"
          >
            New Analysis
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="w-10 h-10 flex items-center justify-center border border-border bg-card text-muted-foreground"
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            className="w-10 h-10 flex items-center justify-center border border-border bg-card text-foreground"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="md:hidden border-b border-border bg-background px-4 py-4 space-y-2"
          >
            <Link
              href="/"
              onClick={() => setIsOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              Overview
            </Link>
            <Link
              href="/report"
              onClick={() => setIsOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              Analyze Repository
            </Link>
            <Link
              href="/report#recent"
              onClick={() => setIsOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              Recent Reports
            </Link>
            <Link
              href="/report"
              onClick={() => setIsOpen(false)}
              className="block px-3 py-2.5 text-xs font-mono uppercase tracking-[0.14em] bg-foreground text-background text-center mt-2"
            >
              New Analysis
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
