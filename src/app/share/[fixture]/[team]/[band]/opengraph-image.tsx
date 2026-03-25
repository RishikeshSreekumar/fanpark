import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "fanpark IPL 2026 Scenario Card";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

interface Props {
  params: Promise<{ fixture: string; team: string; band: string }>;
}

export default async function OGImage({ params }: Props) {
  const { fixture, team, band } = await params;

  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          fontFamily: "sans-serif",
          padding: "60px",
        }}
      >
        <div style={{ fontSize: 32, marginBottom: 16, opacity: 0.8 }}>
          🏏 fanpark · IPL 2026
        </div>
        <div style={{ fontSize: 64, fontWeight: "bold", marginBottom: 24, textAlign: "center" }}>
          {team} Scenario
        </div>
        <div style={{ fontSize: 28, opacity: 0.9, marginBottom: 16 }}>
          Match: {fixture}
        </div>
        <div
          style={{
            background: "rgba(255,255,255,0.2)",
            borderRadius: 16,
            padding: "12px 32px",
            fontSize: 24,
          }}
        >
          Band {band.replace("band-", "")} — View full analysis
        </div>
      </div>
    ),
    { ...size }
  );
}
