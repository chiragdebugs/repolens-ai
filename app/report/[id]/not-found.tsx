import Link from "next/link";
import { AlertCircle, ArrowLeft, FolderSearch } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { RepoInput } from "@/components/RepoInput";

export default function ReportNotFound() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-16 bg-background flex-1">
        <div className="mx-auto max-w-[780px] px-4 sm:px-6 py-16 sm:py-24 space-y-6">
          <div className="border border-border bg-card p-6 sm:p-8 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 border border-[#9e334d]/30 bg-[#f2afc0]/30 dark:bg-[#f2afc0]/15 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5 text-[#9e334d] dark:text-[#f2afc0]" />
              </div>
              <div className="space-y-1.5">
                <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-muted-foreground block">
                  Report Unavailable
                </span>
                <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                  This architecture report could not be found.
                </h1>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  The report identifier may have expired or was never persisted in this environment. Re-submit the repository below to generate a fresh dossier.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/report"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-foreground hover:bg-[#4e397e] dark:hover:bg-[#c2b0dc] text-background hover:text-white dark:hover:text-[#171412] font-mono uppercase tracking-wider text-[11px] font-medium transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Workspace</span>
              </Link>
              <Link
                href="/report#recent"
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-border bg-background hover:bg-muted font-mono uppercase tracking-wider text-[11px] font-medium text-foreground transition-colors"
              >
                <FolderSearch className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Recent Reports</span>
              </Link>
            </div>
          </div>

          <div className="border border-border bg-card p-6 space-y-3">
            <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground block">
              Generate a Fresh Report
            </span>
            <RepoInput variant="compact" />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
