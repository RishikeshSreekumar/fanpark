"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { TeamOnboardingModal } from "@/components/TeamOnboardingModal";
import { StandingsTable } from "@/components/StandingsTable";
import { NRRTranslator } from "@/components/NRRTranslator";
import { FixturesList } from "@/components/FixturesList";
import { IPL_TEAMS } from "@/components/TeamSelector";
import { useStandings } from "@/hooks/useStandings";
import { useFixtures } from "@/hooks/useFixtures";

export default function HomePage() {
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const { data: standings, isLoading, error } = useStandings();
  const { data: fixtures } = useFixtures();

  useEffect(() => {
    const saved = localStorage.getItem("selected_team");
    if (saved) {
      setSelectedTeam(saved);
    } else {
      setShowModal(true);
    }
    setHydrated(true);
  }, []);

  const handleTeamConfirm = (teamId: string) => {
    setSelectedTeam(teamId);
    localStorage.setItem("selected_team", teamId);
    setShowModal(false);
  };

  const handleChangeTeam = () => {
    setShowModal(true);
  };

  const myTeamData = IPL_TEAMS.find((t) => t.team_id === selectedTeam);
  const myTeamStanding = standings?.find((s) => s.team_id === selectedTeam);

  const myFixtures =
    fixtures?.filter(
      (f) => f.team_a_id === selectedTeam || f.team_b_id === selectedTeam
    ) ?? [];

  const upcomingMyFixtures = myFixtures
    .filter((f) => f.status === "scheduled")
    .slice(0, 5);

  const recentMyFixtures = myFixtures
    .filter((f) => f.status === "completed" || f.status === "dls_affected")
    .reverse()
    .slice(0, 3)
    .reverse();

  // Don't render until we've checked localStorage (avoids flash)
  if (!hydrated) return null;

  return (
    <>
      {showModal && <TeamOnboardingModal onConfirm={handleTeamConfirm} />}

      <div className="space-y-5">
        {/* Dashboard header */}
        <div className="flex items-start justify-between">
          <div>
            {selectedTeam && myTeamData ? (
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-sm font-bold shadow-md"
                  style={{
                    backgroundColor: myTeamData.color_hex,
                    color:
                      myTeamData.color_hex === "#A9E8FD" ||
                      myTeamData.color_hex === "#FCBE07"
                        ? "#1e293b"
                        : "#fff",
                  }}
                >
                  {myTeamData.short_name.slice(0, 2)}
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-900 leading-tight">
                    {myTeamData.name}
                  </h1>
                  <p className="text-slate-400 text-xs mt-0.5">IPL 2025 · My Team Dashboard</p>
                </div>
              </div>
            ) : (
              <div>
                <h1 className="text-2xl font-bold text-slate-900">My Team</h1>
                <p className="text-slate-500 text-sm mt-0.5">IPL 2025 · NRR Tracker</p>
              </div>
            )}
          </div>
          {selectedTeam && (
            <button
              onClick={handleChangeTeam}
              className="text-xs text-slate-500 hover:text-slate-700 border border-slate-200 bg-white rounded-lg px-3 py-1.5 hover:bg-slate-50 transition-colors mt-1"
            >
              Change team
            </button>
          )}
        </div>

        {/* No team — empty state */}
        {!selectedTeam && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-3xl mx-auto mb-4">
              🏏
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-1">Pick your team</h3>
            <p className="text-slate-400 text-sm mb-5 max-w-xs mx-auto">
              Get a personalised dashboard with NRR analysis and upcoming fixtures
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="px-6 py-2.5 bg-blue-900 text-white rounded-xl font-semibold text-sm hover:bg-blue-800 transition-colors shadow-sm"
            >
              Select My Team
            </button>
          </div>
        )}

        {/* NRR status card */}
        {selectedTeam && myTeamStanding && standings && (
          <NRRTranslator myTeam={myTeamStanding} allStandings={standings} />
        )}

        {/* Loading skeleton for NRR card */}
        {selectedTeam && isLoading && (
          <div className="rounded-2xl bg-white border border-slate-200 h-24 animate-pulse" />
        )}

        {/* My Fixtures */}
        {selectedTeam && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-semibold text-slate-700 text-sm">
                {myTeamData?.short_name} Fixtures
              </h2>
              <Link
                href="/fixtures"
                className="text-xs text-blue-600 hover:text-blue-700 font-medium"
              >
                All fixtures →
              </Link>
            </div>

            {fixtures === undefined ? (
              <div className="p-6 text-center">
                <div className="inline-block w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : recentMyFixtures.length === 0 && upcomingMyFixtures.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-sm">No fixtures loaded yet</div>
            ) : (
              <>
                {recentMyFixtures.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-slate-50 border-b border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        Recent
                      </span>
                    </div>
                    <FixturesList fixtures={recentMyFixtures} highlightTeamId={selectedTeam} />
                  </div>
                )}
                {upcomingMyFixtures.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-slate-50 border-b border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        Upcoming
                      </span>
                    </div>
                    <FixturesList fixtures={upcomingMyFixtures} highlightTeamId={selectedTeam} />
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Standings */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-700 text-sm">Standings</h2>
            {standings && (
              <span className="text-xs text-slate-400">
                {Math.floor(
                  standings.reduce((sum, s) => sum + s.matches_played, 0) / 2
                )}{" "}
                matches played
              </span>
            )}
          </div>
          {isLoading ? (
            <div className="p-12 text-center">
              <div className="inline-block w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-slate-400 text-sm">Loading standings...</p>
            </div>
          ) : error ? (
            <div className="p-8 text-center text-red-500 text-sm">
              Failed to load standings. Is Supabase running?
            </div>
          ) : (
            <StandingsTable standings={standings ?? []} highlightTeamId={selectedTeam ?? undefined} />
          )}
        </div>
      </div>
    </>
  );
}
