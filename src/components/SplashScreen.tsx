"use client";
import { useEffect, useState } from "react";

function SplashBall() {
  return (
    <svg viewBox="0 0 40 40" className="w-full h-full" aria-hidden="true">
      {/* Ball body */}
      <circle cx="20" cy="20" r="18" fill="#dc2626" />
      {/* Top seam arc */}
      <path
        d="M4 17 C8 12, 13.5 10.5, 20 10.5 C26.5 10.5, 32 12, 36 17"
        stroke="white"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      {/* Bottom seam arc */}
      <path
        d="M4 23 C8 28, 13.5 29.5, 20 29.5 C26.5 29.5, 32 28, 36 23"
        stroke="white"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      {/* Center vertical seam */}
      <line x1="20" y1="2" x2="20" y2="38" stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" />
      {/* Stitch dots — top */}
      <circle cx="8.5"  cy="15.2" r="0.85" fill="white" opacity="0.65" />
      <circle cx="12.5" cy="12.5" r="0.85" fill="white" opacity="0.65" />
      <circle cx="17"   cy="11"   r="0.85" fill="white" opacity="0.65" />
      <circle cx="23"   cy="11"   r="0.85" fill="white" opacity="0.65" />
      <circle cx="27.5" cy="12.5" r="0.85" fill="white" opacity="0.65" />
      <circle cx="31.5" cy="15.2" r="0.85" fill="white" opacity="0.65" />
      {/* Stitch dots — bottom */}
      <circle cx="8.5"  cy="24.8" r="0.85" fill="white" opacity="0.65" />
      <circle cx="12.5" cy="27.5" r="0.85" fill="white" opacity="0.65" />
      <circle cx="17"   cy="29"   r="0.85" fill="white" opacity="0.65" />
      <circle cx="23"   cy="29"   r="0.85" fill="white" opacity="0.65" />
      <circle cx="27.5" cy="27.5" r="0.85" fill="white" opacity="0.65" />
      <circle cx="31.5" cy="24.8" r="0.85" fill="white" opacity="0.65" />
    </svg>
  );
}

export function SplashScreen() {
  const [phase, setPhase] = useState<"idle" | "visible" | "exiting" | "done">("idle");

  useEffect(() => {
    if (typeof sessionStorage !== "undefined" && sessionStorage.getItem("fanpark_splash_done")) {
      setPhase("done");
      return;
    }
    setPhase("visible");
    sessionStorage.setItem("fanpark_splash_done", "1");

    const exitTimer  = setTimeout(() => setPhase("exiting"), 1500);
    const doneTimer  = setTimeout(() => setPhase("done"),    1950);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "idle" || phase === "done") return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center select-none overflow-hidden"
      style={{
        backgroundColor: "#070d1a",
        animation: phase === "exiting" ? "splashExit 0.45s ease forwards" : undefined,
        pointerEvents: phase === "exiting" ? "none" : "all",
      }}
    >
      {/* Stadium floodlight radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 65% 48% at 50% 52%, rgba(90,50,200,0.22) 0%, rgba(240,90,20,0.07) 55%, transparent 75%)",
          animation: "stadiumGlow 3.2s ease-in-out infinite",
        }}
      />
      {/* Top flare — stadium lights */}
      <div
        className="absolute top-0 left-0 right-0 h-40 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 100% at 50% 0%, rgba(255,210,80,0.08), transparent 70%)",
        }}
      />

      <div className="relative flex flex-col items-center gap-5">
        {/* Cricket ball — pulse in, then spin */}
        <div
          className="relative"
          style={{
            animation: "ballPulseIn 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
          }}
        >
          <div
            className="w-24 h-24"
            style={{ animation: "ballSpin 1.8s linear 0.25s infinite" }}
          >
            <SplashBall />
          </div>
          {/* Red glow ring */}
          <div
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{ boxShadow: "0 0 45px 14px rgba(220,38,38,0.2)" }}
          />
        </div>

        {/* FanPark wordmark — snaps up from below */}
        <div
          style={{
            animation: "wordmarkSnap 0.26s cubic-bezier(0.16, 1, 0.3, 1) 0.42s both",
          }}
        >
          <span className="font-display font-extrabold text-[52px] leading-none uppercase tracking-wide drop-shadow-lg">
            <span className="text-white">Fan</span>
            <span style={{ color: "#22c55e" }}>Park</span>
          </span>
        </div>

        {/* Tagline — fades in at 0.6s */}
        <div
          style={{
            animation: "taglineReveal 0.38s ease 0.62s both",
          }}
        >
          <span
            className="text-[11px] font-bold uppercase tracking-[0.28em] italic"
            style={{ color: "rgba(148,163,184,0.72)" }}
          >
            Every Fan&apos;s Stadium
          </span>
        </div>
      </div>
    </div>
  );
}
