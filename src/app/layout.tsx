import type { Metadata } from "next";
import { Inter, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { PublicShell } from "@/components/PublicShell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  weight: ["600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "fanpark — IPL 2026",
  description: "Real-time IPL standings, NRR tracker, and What-If scenario engine for IPL fans.",
  openGraph: {
    title: "fanpark — IPL 2026",
    description: "Live standings, NRR calculator & What-If scenarios. Your ultimate IPL 2026 fan companion.",
    siteName: "fanpark",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "fanpark — IPL 2026",
    description: "Live standings, NRR calculator & What-If scenarios. Your ultimate IPL 2026 fan companion.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${barlowCondensed.variable}`}>
      <body className="bg-slate-50">
        <Providers>
          <PublicShell>{children}</PublicShell>
        </Providers>
      </body>
    </html>
  );
}
