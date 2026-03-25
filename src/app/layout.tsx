import type { Metadata, Viewport } from "next";
import { Inter, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { PublicShell } from "@/components/PublicShell";
import { ServiceWorkerRegistration } from "@/components/ServiceWorkerRegistration";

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

export const viewport: Viewport = {
  themeColor: "#1a0533",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: "FanPark — IPL 2026",
  description:
    "Real-time IPL standings, NRR tracker, and What-If scenario engine for IPL fans.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "FanPark",
  },
  formatDetection: { telephone: false },
  openGraph: {
    title: "FanPark — IPL 2026",
    description:
      "Live standings, NRR calculator & What-If scenarios. Your ultimate IPL 2026 fan companion.",
    siteName: "FanPark",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FanPark — IPL 2026",
    description:
      "Live standings, NRR calculator & What-If scenarios. Your ultimate IPL 2026 fan companion.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${barlowCondensed.variable}`}>
      <head>
        {/* Apple PWA meta */}
        <meta name="mobile-web-app-capable" content="yes" />
        <link rel="apple-touch-icon" href="/icon.svg" />
      </head>
      <body className="bg-slate-50">
        <ServiceWorkerRegistration />
        <Providers>
          <PublicShell>{children}</PublicShell>
        </Providers>
      </body>
    </html>
  );
}
