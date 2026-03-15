"use client";
import { useState } from "react";
import { useFixtures } from "@/hooks/useFixtures";
import { FixturesList } from "@/components/FixturesList";

type FilterType = "all" | "scheduled" | "completed";

const filters: { key: FilterType; label: string; dot: string }[] = [
  { key: "all", label: "All", dot: "bg-slate-400" },
  { key: "scheduled", label: "Upcoming", dot: "bg-blue-500" },
  { key: "completed", label: "Results", dot: "bg-green-500" },
];

export default function FixturesPage() {
  const { data: fixtures, isLoading, error } = useFixtures();
  const [filter, setFilter] = useState<FilterType>("all");

  const filtered =
    fixtures?.filter((f) => {
      if (filter === "scheduled") return f.status === "scheduled";
      if (filter === "completed")
        return (
          f.status === "completed" ||
          f.status === "dls_affected" ||
          f.status === "abandoned"
        );
      return true;
    }) ?? [];

  const counts: Record<FilterType, number> = {
    all: fixtures?.length ?? 0,
    scheduled: fixtures?.filter((f) => f.status === "scheduled").length ?? 0,
    completed: fixtures?.filter((f) => f.status !== "scheduled").length ?? 0,
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">IPL 2025 Fixtures</h1>
        <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
          {counts.all > 0 ? `${counts.all} league matches` : "All league matches"}
        </p>
      </div>

      {/* Segmented control */}
      <div className="inline-flex items-center bg-slate-100 rounded-xl p-1 gap-0.5">
        {filters.map(({ key, label, dot }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150 ${
              filter === key
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 transition-opacity ${dot} ${
                filter === key ? "opacity-100" : "opacity-40"
              }`}
            />
            {label}
            <span
              className={`text-xs tabular-nums font-medium ${
                filter === key ? "text-slate-500" : "text-slate-400"
              }`}
            >
              {counts[key]}
            </span>
          </button>
        ))}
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
            <p className="text-slate-500 font-medium text-sm">
              No {filter !== "all" ? (filter === "scheduled" ? "upcoming" : "completed") : ""} fixtures
            </p>
            <p className="text-slate-400 text-xs mt-1">Check back later</p>
          </div>
        ) : (
          <FixturesList fixtures={filtered} grouped />
        )}
      </div>
    </div>
  );
}
