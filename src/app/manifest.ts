import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FanPark — IPL 2026",
    short_name: "FanPark",
    description:
      "Real-time IPL standings, NRR tracker & What-If scenarios. Every Fan's Stadium.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#070d1a",
    theme_color: "#1a0533",
    categories: ["sports", "entertainment"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        purpose: "any" as any,
      },
    ],
    screenshots: [],
  };
}
