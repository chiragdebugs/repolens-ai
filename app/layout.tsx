import type { Metadata } from "next";
import localFont from "next/font/local";
import "@designcodeio/threeui/style.css";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "sonner";

const onestSans = localFont({
  src: "./fonts/onest-latin.woff2",
  variable: "--font-sans",
  weight: "100 900",
  display: "swap",
});

const geistMono = localFont({
  src: "./fonts/geist-mono-latin.woff2",
  variable: "--font-mono",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RepoLens AI — Repository Architecture & Codebase Intelligence",
  description:
    "Explore unfamiliar codebases, uncover architectural relationships, understand dependencies and discover actionable insights with AI-powered repository intelligence.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${onestSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-[#1b1613] selection:text-[#e4e0d1] dark:selection:bg-[#ebe6d8] dark:selection:text-[#171412]">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster richColors position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
