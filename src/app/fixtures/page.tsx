"use client";
import { useState, useEffect, useCallback } from "react";
import { useFixtures } from "@/hooks/useFixtures";
import { FixturesList, getTeam } from "@/components/FixturesList";
import { IPL_TEAMS } from "@/components/TeamSelector";

type StatusFilter = "all" | "scheduled" | "completed";

const statusFilters: { key: StatusFilter; label: string; dot: string }[] = [
  { key: "all", label: "All", dot: "bg-slate-400" },
  { key: "scheduled", label: "Upcoming", dot: "bg-blue-500" },
  { key: "completed", label: "Results", dot: "bg-green-500" },
];

export default function FixturesPage() {
  const { data: fixtures, isLoading, error } = useFixtures();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [teamFilter, setTeamFilter] = useState<string>("");
  const [venueFilter, setVenueFilter] = useState<string>("");
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [hasCompletedAbove, setHasCompletedAbove] = useState(false);

  // Scroll tracking
  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;
      setShowScrollTop(scrollY > 300);

      // Show "next match" button only while the next-match card is still below the viewport
      const nextMatchEl = document.getElementById("next-match");
      if (nextMatchEl) {
        const rect = nextMatchEl.getBoundingClientRect();
        setHasCompletedAbove(rect.top > window.innerHeight);
      } else {
        setHasCompletedAbove(false);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [fixtures]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const scrollToNextMatch = useCallback(() => {
    const el = document.getElementById("next-match");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  // Unique venues from all fixtures
  const venues = Array.from(
    new Set((fixtures ?? []).map((f) => f.venue).filter(Boolean) as string[])
  ).sort();

  const filtered =
    fixtures?.filter((f) => {
      if (statusFilter === "scheduled" && f.status !== "scheduled") return false;
      if (statusFilter === "completed" && f.status === "scheduled") return false;
      if (teamFilter && f.team_a_id !== teamFilter && f.team_b_id !== teamFilter) return false;
      if (venueFilter && f.venue !== venueFilter) return false;
      return true;
    }) ?? [];

  const counts: Record<StatusFilter, number> = {
    all: fixtures?.length ?? 0,
    scheduled: fixtures?.filter((f) => f.status === "scheduled").length ?? 0,
    completed: fixtures?.filter((f) => f.status !== "scheduled").length ?? 0,
  };

  const activeFilterCount = (teamFilter ? 1 : 0) + (venueFilter ? 1 : 0);

  // Whether there are upcoming matches in the current *filtered* view (for the go-to-next button)
  const hasNextMatch = filtered.some((f) => f.status === "scheduled");
  const showGoToNext = hasNextMatch && hasCompletedAbove && statusFilter !== "scheduled";

  return (
    <div className="space-y-4 pb-20">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">IPL 2026 Fixtures</h1>
        <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
          {counts.all > 0 ? `${counts.all} league matches` : "All league matches"}
        </p>
      </div>

      {/* Status segmented control */}
      <div className="inline-flex items-center bg-slate-100 rounded-xl p-1 gap-0.5">
        {statusFilters.map(({ key, label, dot }) => (
          <button
            key={key}
            onClick={() => setStatusFilter(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150 ${
              statusFilter === key
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 transition-opacity ${dot} ${
                statusFilter === key ? "opacity-100" : "opacity-40"
              }`}
            />
            {label}
            <span
              className={`text-xs tabular-nums font-medium ${
                statusFilter === key ? "text-slate-500" : "text-slate-400"
              }`}
            >
              {counts[key]}
            </span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="space-y-3">
        {/* Team filter chips */}
        <div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Filter by team</p>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setTeamFilter("")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                !teamFilter
                  ? "bg-slate-800 border-slate-800 text-white"
                  : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
              }`}
            >
              All teams
            </button>
            {IPL_TEAMS.map((team) => {
              const isActive = teamFilter === team.team_id;
              const textColor = team.color_hex === "#A9E8FD" || team.color_hex === "#FCBE07" ? "#1e293b" : "#ffffff";
              return (
                <button
                  key={team.team_id}
                  onClick={() => setTeamFilter(isActive ? "" : team.team_id)}
                  className={`flex items-center gap-1.5 pl-1.5 pr-3 py-1 rounded-full text-xs font-semibold border-2 transition-all ${
                    isActive ? "shadow-sm border-transparent" : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                  style={isActive ? { backgroundColor: team.color_hex, borderColor: team.color_hex, color: textColor } : {}}
                >
                  <span
                    className="w-5 h-5 rounded-full overflow-hidden flex items-center justify-center text-[9px] font-black shrink-0"
                    style={{ backgroundColor: isActive ? "rgba(255,255,255,0.25)" : team.color_hex, color: textColor }}
                  >
                    {team.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={team.logo_url}
                        alt={team.short_name}
                        className="w-full h-full object-contain p-px"
                        onError={(e) => {
                          const img = e.currentTarget as HTMLImageElement;
                          img.style.display = "none";
                          const sib = img.nextElementSibling as HTMLElement | null;
                          if (sib) sib.removeAttribute("hidden");
                        }}
                      />
                    ) : null}
                    <span hidden={!!team.logo_url}>{team.short_name.slice(0, 2)}</span>
                  </span>
                  <span style={isActive ? { color: textColor } : {}}>{team.short_name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Venue filter */}
        {venues.length > 0 && (
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Filter by venue</p>
            <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-4 px-4 no-scrollbar">
              <button
                onClick={() => setVenueFilter("")}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  !venueFilter
                    ? "bg-slate-800 border-slate-800 text-white"
                    : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
                }`}
              >
                All venues
              </button>
              {venues.map((venue) => (
                <button
                  key={venue}
                  onClick={() => setVenueFilter(venueFilter === venue ? "" : venue)}
                  className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    venueFilter === venue
                      ? "bg-blue-600 border-blue-600 text-white shadow-sm"
                      : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {venue}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Active filter summary */}
        {activeFilterCount > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">
              Showing {filtered.length} of {fixtures?.length ?? 0} matches
            </span>
            <button
              onClick={() => { setTeamFilter(""); setVenueFilter(""); }}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Clear filters ×
            </button>
          </div>
        )}
      </div>

      {/* Fixtures list card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="inline-block w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-slate-400 text-sm">Loading fixtures...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <span className="text-3xl block mb-2">⚠️</span>
            <p className="text-red-500 text-sm">Failed to load fixtures.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <span className="text-3xl block mb-2">📅</span>
            <p className="text-slate-500 font-medium text-sm">No matching fixtures</p>
            <p className="text-slate-400 text-xs mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <FixturesList fixtures={filtered} grouped />
        )}
      </div>

      {/* Floating action buttons */}
      <div className="fixed bottom-20 right-4 flex flex-col gap-2 z-40">
        {showGoToNext && (
          <button
            onClick={scrollToNextMatch}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg transition-all duration-200"
          >
            <span>⏭</span>
            Next match
          </button>
        )}
        {showScrollTop && (
          <button
            onClick={scrollToTop}
            className="flex items-center justify-center w-10 h-10 bg-white hover:bg-slate-50 text-slate-700 rounded-full shadow-lg border border-slate-200 transition-all duration-200 self-end"
            aria-label="Back to top"
          >
            <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
              <path d="M4 10L8 6L12 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
