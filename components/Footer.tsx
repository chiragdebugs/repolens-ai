import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { GithubIcon, LinkedinIcon } from "./icons";

export function Footer() {
  return (
    <footer className="bg-background border-t border-border py-7">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <BrandMark className="w-5 h-5 text-foreground" />
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
            RepoLens AI
          </span>
        </div>

        <p className="text-xs font-mono text-muted-foreground text-center">
          GitHub REST API &amp; Gemini architecture intelligence.
        </p>

        <div className="flex items-center gap-1.5">
          <Link
            href="https://www.linkedin.com/in/chirag-tapre-47a426192/"
            target="_blank"
            rel="noreferrer"
            className="w-8 h-8 border border-transparent hover:border-border flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            aria-label="LinkedIn"
          >
            <LinkedinIcon className="w-4 h-4" />
          </Link>
          <Link
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="w-8 h-8 border border-transparent hover:border-border flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            aria-label="GitHub"
          >
            <GithubIcon className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
