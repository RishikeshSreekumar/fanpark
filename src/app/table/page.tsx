"use client";
import { useStandings } from "@/hooks/useStandings";
import { StandingsTable } from "@/components/StandingsTable";

export default function TablePage() {
  const { data: standings, isLoading, error } = useStandings();

  const matchesPlayed = standings
    ? Math.floor(standings.reduce((sum, s) => sum + s.matches_played, 0) / 2)
    : 0;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">IPL 2026 Standings</h1>
        <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
          {matchesPlayed > 0
            ? `${matchesPlayed} of 70 league matches played`
            : "League standings"}
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="inline-block w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-slate-400 text-sm">Loading standings...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-red-500 text-sm">Failed to load standings.</div>
        ) : (
          <StandingsTable standings={standings ?? []} />
        )}
      </div>
    </div>
  );
}
