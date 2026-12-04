import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ReportWorkspaceClient } from "@/components/workspace/ReportWorkspaceClient";

export const dynamic = "force-dynamic";

interface ReportPageProps {
  searchParams: Promise<{ url?: string }>;
}

export default async function ReportPage({ searchParams }: ReportPageProps) {
  const resolved = await searchParams;
  const targetUrl = typeof resolved.url === "string" ? resolved.url : null;

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-16 bg-background flex flex-col flex-1">
        <ReportWorkspaceClient
          key={targetUrl ?? "launcher"}
          url={targetUrl}
        />
      </main>
      <Footer />
    </>
  );
}
