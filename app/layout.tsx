import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVariables } from "@/lib/fonts";
import { AppProviders } from "@/components/providers/app-providers";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: {
    default: "Origyn — Idea to production-ready app",
    template: "%s · Origyn",
  },
  description:
    "Origyn is a premium AI app builder and visual editor for founders. Describe your idea, generate a beautiful app, and edit it live.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ),
  applicationName: "Origyn",
  openGraph: {
    title: "Origyn — Idea to production-ready app",
    description:
      "Turn a business idea into a beautiful, production-ready app you can edit live.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFAF7" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0c0e" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={cn(fontVariables)}>
      {/* suppressHydrationWarning: browser extensions (Grammarly, form
          observers like jf-observer-attached, etc.) mutate <body> attributes
          before React hydrates. This suppresses the resulting attribute-only
          warning on <body> itself — it does NOT mask mismatches in our app. */}
      <body suppressHydrationWarning className="min-h-dvh bg-background font-sans">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
