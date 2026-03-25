import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "fanpark — IPL 2026";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 55%, #312e81 100%)",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Decorative orange accent bar */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 8,
            background: "linear-gradient(90deg, #f97316, #facc15, #f97316)",
          }}
        />

        {/* Cricket ball icon */}
        <div
          style={{
            width: 100,
            height: 100,
            borderRadius: "50%",
            background: "#dc2626",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 32,
            boxShadow: "0 0 60px rgba(220,38,38,0.4)",
          }}
        >
          <div style={{ display: "flex", fontSize: 56 }}>🏏</div>
        </div>

        {/* App name */}
        <div
          style={{
            fontSize: 96,
            fontWeight: 900,
            color: "white",
            letterSpacing: "-3px",
            lineHeight: 1,
            marginBottom: 16,
          }}
        >
          fanpark
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: 32,
            color: "rgba(148,163,184,0.9)",
            fontWeight: 500,
            letterSpacing: "0.5px",
            marginBottom: 48,
          }}
        >
          Your IPL 2026 companion
        </div>

        {/* Feature pills */}
        <div style={{ display: "flex", gap: 16 }}>
          {["Live Standings", "NRR Calculator", "What-If Scenarios", "Team Dashboard"].map(
            (label) => (
              <div
                key={label}
                style={{
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  borderRadius: 100,
                  padding: "10px 20px",
                  color: "rgba(255,255,255,0.7)",
                  fontSize: 20,
                  fontWeight: 600,
                }}
              >
                {label}
              </div>
            )
          )}
        </div>
      </div>
    ),
    { ...size }
  );
}
