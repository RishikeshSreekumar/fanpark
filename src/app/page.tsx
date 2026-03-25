"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { TeamOnboardingModal } from "@/components/TeamOnboardingModal";
import { IPL_TEAMS } from "@/components/TeamSelector";
import { TeamLogoCircle } from "@/components/FixturesList";
import { NRRTranslator } from "@/components/NRRTranslator";
import { SeasonPerformers } from "@/components/SeasonPerformers";
import { NextFixtureCard } from "@/components/NextFixtureCard";
import { FixtureShareModal } from "@/components/FixtureShareModal";
import { useStandings } from "@/hooks/useStandings";
import { useFixtures } from "@/hooks/useFixtures";
import { usePlayerStats } from "@/hooks/usePlayerStats";
import { useH2H } from "@/hooks/useH2H";
import { Fixture } from "@/types";

function getTeamColor(teamId: string): string {
  return IPL_TEAMS.find((t) => t.team_id === teamId)?.color_hex ?? "#1e293b";
}

function getTeamName(teamId: string): string {
  return IPL_TEAMS.find((t) => t.team_id === teamId)?.name ?? teamId;
}

// ----------------------------------------------------------------
// Context stat line for recent results
// e.g. "MI chased 151 in 16.3 overs" or "KKR restricted to 172"
// ----------------------------------------------------------------
function buildContextStat(f: Fixture, myTeamId: string): string | null {
  if (!f.result) return null;
  const { win_type, winning_team_id, losing_team_id, team_a_runs, team_a_overs, team_b_runs, team_b_overs } = f.result;

  if (win_type === "tie" || win_type === "super_over") return null;

  // In match_results: team_a always bats first, team_b chases.
  // If win_type="runs" → batting-first team (team_a) won → winner = batting first team
  // If win_type="wickets" → chasing team (team_b) won → winner = chasing team
  const battingFirstTeamId = win_type === "runs" ? winning_team_id : losing_team_id;
  const chasingTeamId = win_type === "runs" ? losing_team_id : winning_team_id;
  const opponentId = battingFirstTeamId === myTeamId ? chasingTeamId : battingFirstTeamId;
  const iWon = winning_team_id === myTeamId;
  const iWasBattingFirst = battingFirstTeamId === myTeamId;

  if (iWon && !iWasBattingFirst) {
    // I chased successfully
    if (team_b_overs != null && Number(team_b_overs) < 20) {
      return `Chased ${team_a_runs} in ${team_b_overs} overs`;
    }
    return `Chased down ${team_a_runs}`;
  } else if (iWon && iWasBattingFirst) {
    // I defended — opponent fell short
    return `${opponentId} could only reach ${team_b_runs} of ${team_a_runs}`;
  } else if (!iWon && iWasBattingFirst) {
    // I batted first, opponent chased me down
    if (team_b_overs != null && Number(team_b_overs) < 20) {
      return `${opponentId} chased ${team_a_runs} in ${team_b_overs} overs`;
    }
    return `${opponentId} chased down ${team_a_runs}`;
  } else {
    // I was chasing and fell short
    return `Could only reach ${team_b_runs} chasing ${team_a_runs}`;
  }
}

// ----------------------------------------------------------------
// Section 4 — Recent Results (editorial redesign)
// ----------------------------------------------------------------
function RecentResultsSection({
  fixtures,
  myTeamId,
}: {
  fixtures: Fixture[];
  myTeamId: string;
}) {
  if (!fixtures.length) return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Recent results</span>
        <Link href="/fixtures" className="text-[11px] font-semibold text-blue-600 hover:text-blue-700">
          All fixtures →
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
        {fixtures.map((f) => {
          const opponent = f.team_a_id === myTeamId ? f.team_b_id : f.team_a_id;
          const dateLabel = new Date(f.match_date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          });
          const contextStat = buildContextStat(f, myTeamId);

          let resultText = "Played";
          let resultColor = "#64748b";
          let isWin = false;

          if (f.status === "abandoned") {
            resultText = "No Result";
          } else if (f.status === "dls_affected") {
            resultText = "DLS result";
            resultColor = "#d97706";
          } else if (f.status === "completed" && f.result) {
            const won = f.result.winning_team_id === myTeamId;
            isWin = won;
            const margin = f.result.win_margin;
            const type = f.result.win_type;
            const marginText =
              type === "wickets" ? `${margin} wkts` :
              type === "runs" ? `${margin} runs` :
              type === "tie" ? "Tied" : "Super Over";
            resultText = won ? `Won · ${marginText}` : `Lost · ${marginText}`;
            resultColor = won ? "#15803d" : "#dc2626";
          }

          return (
            <div key={f.fixture_id} className="px-4 py-3 flex items-start gap-3">
              {/* Opponent logo */}
              <div className="mt-0.5 shrink-0">
                <TeamLogoCircle teamId={opponent} size="sm" />
              </div>

              {/* Match info */}
              <div className="flex-1 min-w-0">
                {/* Result label — dominant */}
                <div className="text-base font-black leading-tight" style={{ color: resultColor }}>
                  {resultText}
                </div>
                {/* Opponent + date */}
                <div className="text-xs text-slate-500 mt-0.5">
                  vs {opponent} · {dateLabel}{f.venue ? ` · ${f.venue.split(",")[0]}` : ""}
                </div>
                {/* Context stat */}
                {contextStat && (
                  <div className="text-[11px] text-slate-400 mt-1 italic">{contextStat}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ----------------------------------------------------------------
// Main page content
// ----------------------------------------------------------------
function HomePageContent() {
  const searchParams = useSearchParams();
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const [viewingTeam, setViewingTeam] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showFixtureShare, setShowFixtureShare] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const { data: standings, isLoading } = useStandings();
  const { data: fixtures } = useFixtures();
  const displayTeamId = viewingTeam ?? selectedTeam;
  const { data: performers } = usePlayerStats(displayTeamId);

  // Find next fixture for H2H query
  const myFixtures = fixtures?.filter(
    (f) => f.team_a_id === displayTeamId || f.team_b_id === displayTeamId
  ) ?? [];
  const nextFixture = myFixtures.find((f) => f.status === "scheduled") ?? null;
  const opponentId = nextFixture
    ? (nextFixture.team_a_id === displayTeamId ? nextFixture.team_b_id : nextFixture.team_a_id)
    : null;
  const { data: h2h } = useH2H(displayTeamId, opponentId);

  // Load saved team from localStorage once on mount
  useEffect(() => {
    const saved = localStorage.getItem("selected_team");
    if (saved) setSelectedTeam(saved);
    if (!saved && !searchParams.get("team")) setShowModal(true);
    setHydrated(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // React to URL ?team= param changes (team browsing via nav dropdown)
  useEffect(() => {
    const paramTeam = searchParams.get("team");
    if (paramTeam && IPL_TEAMS.some((t) => t.team_id === paramTeam)) {
      setViewingTeam(paramTeam);
    } else {
      setViewingTeam(null);
    }
  }, [searchParams]);

  const handleTeamConfirm = (teamId: string) => {
    setSelectedTeam(teamId);
    localStorage.setItem("selected_team", teamId);
    setShowModal(false);
    if (viewingTeam === teamId) setViewingTeam(null);
    window.dispatchEvent(new CustomEvent("fanpark:team-selected"));
  };

  const myTeamStanding = standings?.find((s) => s.team_id === displayTeamId);
  const teamColor = displayTeamId ? getTeamColor(displayTeamId) : "#1e293b";

  const recentMyFixtures = myFixtures
    .filter((f) => f.status === "completed" || f.status === "dls_affected" || f.status === "abandoned")
    .slice(-2); // last 2

  if (!hydrated) return null;

  return (
    <>
      {showModal && (
        <TeamOnboardingModal onConfirm={handleTeamConfirm} initialTeam={selectedTeam} />
      )}
      {showFixtureShare && nextFixture && displayTeamId && (
        <FixtureShareModal
          fixture={nextFixture}
          myTeamId={displayTeamId}
          h2h={h2h ?? null}
          onClose={() => setShowFixtureShare(false)}
        />
      )}

      <div className="space-y-5 pb-4">
        {/* No team selected */}
        {!displayTeamId && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-3xl mx-auto mb-4">
              🏏
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-1">Pick your team</h3>
            <p className="text-slate-400 text-sm mb-5 max-w-xs mx-auto">
              Get a personalised dashboard with season performers, NRR analysis and upcoming fixtures
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="px-6 py-2.5 bg-blue-900 text-white rounded-xl font-semibold text-sm hover:bg-blue-800 transition-colors shadow-sm"
            >
              Select My Team
            </button>
          </div>
        )}

        {/* Loading skeleton */}
        {displayTeamId && isLoading && (
          <div className="rounded-2xl bg-white border border-slate-200 h-64 animate-pulse" />
        )}

        {/* ── Browsing banner (shown when viewing a team that isn't "my team") ── */}
        {viewingTeam && viewingTeam !== selectedTeam && (
          <div className="flex items-center justify-between gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
            <div className="flex items-center gap-2 min-w-0">
              <svg className="w-4 h-4 text-amber-500 shrink-0" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 3a.75.75 0 110 1.5A.75.75 0 018 4zm0 2.75a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 018 6.75z" />
              </svg>
              <span className="text-xs font-medium text-amber-800 truncate">
                Browsing <span className="font-bold">{viewingTeam}</span>
                {selectedTeam ? ` · your team is ${selectedTeam}` : ""}
              </span>
            </div>
            <button
              onClick={() => {
                // Clear the ?team= param by navigating to home
                window.history.replaceState(null, "", "/");
                setViewingTeam(null);
              }}
              className="shrink-0 text-[11px] font-semibold text-amber-700 hover:text-amber-900 border border-amber-300 hover:border-amber-400 bg-white rounded-lg px-2.5 py-1 transition-colors"
            >
              {selectedTeam ? `Back to ${selectedTeam}` : "Go to my team"}
            </button>
          </div>
        )}

        {/* ── Section 1: NRR Translator ── */}
        {displayTeamId && myTeamStanding && (
          <NRRTranslator
            myTeam={myTeamStanding}
            allStandings={standings ?? []}
            onChangeTeam={viewingTeam === null ? () => setShowModal(true) : undefined}
          />
        )}

        {/* ── Section 2: Season Performers ── */}
        {displayTeamId && performers && (
          <SeasonPerformers performers={performers} teamColor={teamColor} />
        )}

        {/* Performer skeleton */}
        {displayTeamId && !performers && !isLoading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="rounded-xl bg-slate-100 h-28 animate-pulse" />
            ))}
          </div>
        )}

        {/* ── Section 3: Next Fixture ── */}
        {displayTeamId && nextFixture && (
          <NextFixtureCard
            fixture={nextFixture}
            myTeamId={displayTeamId}
            h2h={h2h ?? null}
            onShare={() => setShowFixtureShare(true)}
          />
        )}

        {/* ── Section 4: Recent Results ── */}
        {displayTeamId && recentMyFixtures.length > 0 && (
          <RecentResultsSection fixtures={recentMyFixtures} myTeamId={displayTeamId} />
        )}
      </div>
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <HomePageContent />
    </Suspense>
  );
}
