"use client";
import { useEffect, useState, useCallback } from "react";

// ─── Tour step definitions ───────────────────────────────────────────

const TOUR_STEPS = [
  {
    title: "Welcome to Fanpark! 🏏",
    description:
      "Your ultimate IPL 2026 companion. Track your team, explore standings, and predict playoffs — all in one place.",
    icon: "👋",
  },
  {
    title: "My Team Dashboard",
    description:
      "Pick your favourite team and get a personalised dashboard with rank, NRR, season performers, and upcoming matches.",
    icon: "🏠",
  },
  {
    title: "Season Hub",
    description:
      "Fixtures, live points table, and playoff predictions. Everything about the tournament at your fingertips.",
    icon: "📅",
  },
  {
    title: "What-If & Calculator",
    description:
      "Simulate match results to see how they affect standings, or crunch NRR numbers with the calculator.",
    icon: "🔮",
  },
  {
    title: "You're all set!",
    description:
      "Enjoy the season! Tap the team logo anytime to switch teams. Have fun tracking IPL 2026.",
    icon: "🎉",
  },
];

const STORAGE_KEY = "fanpark_tour_done";

// ─── Component ───────────────────────────────────────────────────────

export function ProductTour() {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);
  // Track exit animation
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    // Only show on first visit, and only after a team has been selected
    if (typeof window === "undefined") return;
    const done = localStorage.getItem(STORAGE_KEY);
    if (done) return;

    const teamSelected = localStorage.getItem("selected_team");

    if (teamSelected) {
      // Returning user with team but tour not done — show after delay
      const t = setTimeout(() => setVisible(true), 600);
      return () => clearTimeout(t);
    }

    // No team yet — wait for team selection event then show tour
    let timer: ReturnType<typeof setTimeout> | null = null;
    const onTeamSelected = () => {
      if (!localStorage.getItem(STORAGE_KEY)) {
        timer = setTimeout(() => setVisible(true), 600);
      }
    };
    window.addEventListener("fanpark:team-selected", onTeamSelected);
    return () => {
      window.removeEventListener("fanpark:team-selected", onTeamSelected);
      if (timer) clearTimeout(timer);
    };
  }, []);

  const dismiss = useCallback(() => {
    setExiting(true);
    setTimeout(() => {
      setVisible(false);
      localStorage.setItem(STORAGE_KEY, "1");
    }, 250);
  }, []);

  const next = () => {
    if (step < TOUR_STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      dismiss();
    }
  };

  const prev = () => {
    if (step > 0) setStep((s) => s - 1);
  };

  if (!visible) return null;

  const current = TOUR_STEPS[step];
  const isLast = step === TOUR_STEPS.length - 1;
  const progress = ((step + 1) / TOUR_STEPS.length) * 100;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm transition-opacity duration-250 ${
          exiting ? "opacity-0" : "opacity-100"
        }`}
        onClick={dismiss}
      />

      {/* Modal card */}
      <div
        className={`fixed z-[101] inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 top-1/2 -translate-y-1/2 sm:w-full sm:max-w-md transition-all duration-250 ${
          exiting ? "opacity-0 scale-95" : "opacity-100 scale-100"
        }`}
      >
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Progress bar */}
          <div className="h-1 bg-slate-100">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-orange-400 transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Content */}
          <div className="px-7 pt-8 pb-6 text-center">
            {/* Icon */}
            <div className="text-5xl mb-4">{current.icon}</div>

            {/* Step indicator */}
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-300 mb-2">
              {step + 1} of {TOUR_STEPS.length}
            </p>

            {/* Title */}
            <h2 className="text-xl font-bold text-slate-900 mb-2 font-display">
              {current.title}
            </h2>

            {/* Description */}
            <p className="text-sm text-slate-500 leading-relaxed max-w-xs mx-auto">
              {current.description}
            </p>
          </div>

          {/* Dot indicators */}
          <div className="flex justify-center gap-1.5 pb-5">
            {TOUR_STEPS.map((_, i) => (
              <button
                key={i}
                onClick={() => setStep(i)}
                className={`rounded-full transition-all duration-200 ${
                  i === step
                    ? "w-6 h-2 bg-gradient-to-r from-purple-500 to-orange-400"
                    : "w-2 h-2 bg-slate-200 hover:bg-slate-300"
                }`}
              />
            ))}
          </div>

          {/* Actions */}
          <div className="px-6 pb-6 flex items-center gap-3">
            {step > 0 ? (
              <button
                onClick={prev}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-500 hover:text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Back
              </button>
            ) : (
              <button
                onClick={dismiss}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Skip
              </button>
            )}
            <button
              onClick={next}
              className="flex-[2] py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-purple-600 to-orange-500 hover:from-purple-700 hover:to-orange-600 shadow-md shadow-purple-500/20 transition-all"
            >
              {isLast ? "Let's Go!" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
