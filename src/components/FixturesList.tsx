"use client";
import { Fixture } from "@/types";
import { IPL_TEAMS } from "./TeamSelector";

interface Props {
  fixtures: Fixture[];
  highlightTeamId?: string;
  grouped?: boolean;
}

function getTeam(teamId: string) {
  return IPL_TEAMS.find((t) => t.team_id === teamId);
}

function getTextColor(colorHex: string) {
  return colorHex === "#A9E8FD" || colorHex === "#FCBE07" ? "#1e293b" : "#ffffff";
}

const statusConfig: Record<
  Fixture["status"],
  { label: string; bg: string; text: string; accent: string }
> = {
  scheduled: {
    label: "Upcoming",
    bg: "bg-blue-50",
    text: "text-blue-600",
    accent: "#3b82f6",
  },
  completed: {
    label: "Completed",
    bg: "bg-green-50",
    text: "text-green-600",
    accent: "#22c55e",
  },
  abandoned: {
    label: "Abandoned",
    bg: "bg-slate-100",
    text: "text-slate-500",
    accent: "#94a3b8",
  },
  dls_affected: {
    label: "DLS",
    bg: "bg-amber-50",
    text: "text-amber-600",
    accent: "#f59e0b",
  },
};

function getCountdown(dateStr: string): string | null {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const matchDay = new Date(dateStr);
  matchDay.setHours(0, 0, 0, 0);
  const diffDays = Math.round(
    (matchDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays < 0) return null;
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Tomorrow";
  return `in ${diffDays} days`;
}

function FixtureCard({
  fixture,
  highlightTeamId,
}: {
  fixture: Fixture;
  highlightTeamId?: string;
}) {
  const teamA = getTeam(fixture.team_a_id);
  const teamB = getTeam(fixture.team_b_id);
  const status = statusConfig[fixture.status];
  const countdown = fixture.status === "scheduled" ? getCountdown(fixture.match_date) : null;
  const isHighlighted =
    highlightTeamId &&
    (fixture.team_a_id === highlightTeamId ||
      fixture.team_b_id === highlightTeamId);

  return (
    <div
      className={`flex items-stretch transition-colors ${
        isHighlighted ? "bg-blue-50/50" : "hover:bg-slate-50/80"
      }`}
    >
      {/* Left accent stripe */}
      <div
        className="w-1 shrink-0 rounded-r-full my-2 ml-1"
        style={{ backgroundColor: status.accent, opacity: 0.7 }}
      />

      <div className="flex items-center gap-3 px-4 py-3.5 flex-1 min-w-0">
        {/* Date */}
        <div className="w-12 shrink-0 text-center">
          <div className="text-sm font-bold text-slate-700 leading-none">
            {new Date(fixture.match_date).toLocaleDateString("en-IN", { day: "numeric" })}
          </div>
          <div className="text-[11px] text-slate-500 uppercase tracking-wide mt-0.5">
            {new Date(fixture.match_date).toLocaleDateString("en-IN", { month: "short" })}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            {new Date(fixture.match_date).toLocaleDateString("en-IN", { weekday: "short" })}
          </div>
        </div>

        {/* Divider */}
        <div className="w-px h-10 bg-slate-150 shrink-0 bg-slate-200" />

        {/* Teams */}
        <div className="flex-1 flex items-center gap-2 min-w-0">
          {/* Team A */}
          <TeamPill
            teamId={fixture.team_a_id}
            team={teamA}
            highlighted={highlightTeamId === fixture.team_a_id}
          />

          <span className="text-slate-300 text-xs font-bold shrink-0 px-0.5">vs</span>

          {/* Team B */}
          <TeamPill
            teamId={fixture.team_b_id}
            team={teamB}
            highlighted={highlightTeamId === fixture.team_b_id}
          />
        </div>

        {/* Right meta: status + countdown/venue */}
        <div className="shrink-0 text-right">
          <span
            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${status.bg} ${status.text}`}
          >
            {status.label}
          </span>

          {countdown && (
            <div className="text-[11px] font-semibold text-blue-600 mt-0.5">{countdown}</div>
          )}

          {!countdown && fixture.venue && (
            <div
              className="text-[10px] text-slate-400 mt-0.5 max-w-[90px] truncate"
              title={fixture.venue}
            >
              {fixture.venue}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TeamPill({
  teamId,
  team,
  highlighted,
}: {
  teamId: string;
  team: ReturnType<typeof getTeam>;
  highlighted: boolean;
}) {
  return (
    <div className="flex items-center gap-1.5 min-w-0">
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-black shadow-sm shrink-0 ring-2 ring-white"
        style={{
          backgroundColor: team?.color_hex ?? "#94a3b8",
          color: team ? getTextColor(team.color_hex) : "#fff",
        }}
      >
        {teamId.slice(0, 2)}
      </div>
      <span
        className={`text-sm font-bold truncate ${
          highlighted ? "text-blue-700" : "text-slate-800"
        }`}
      >
        {teamId}
      </span>
    </div>
  );
}

export function FixturesList({ fixtures, highlightTeamId, grouped = false }: Props) {
  if (!fixtures.length) {
    return (
      <div className="py-12 text-center">
        <span className="text-3xl block mb-2">📅</span>
        <p className="text-slate-400 text-sm">No fixtures to show</p>
      </div>
    );
  }

  if (!grouped) {
    return (
      <div className="divide-y divide-slate-100">
        {fixtures.map((f) => (
          <FixtureCard key={f.fixture_id} fixture={f} highlightTeamId={highlightTeamId} />
        ))}
      </div>
    );
  }

  // Group by date
  const groups: Record<string, Fixture[]> = {};
  for (const f of fixtures) {
    const key = f.match_date.split("T")[0];
    if (!groups[key]) groups[key] = [];
    groups[key].push(f);
  }
  const sortedDates = Object.keys(groups).sort();

  return (
    <div>
      {sortedDates.map((dateKey) => {
        const d = new Date(dateKey);
        const label = d.toLocaleDateString("en-IN", {
          weekday: "long",
          day: "numeric",
          month: "long",
        });
        const isToday =
          new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          }) ===
          d.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          });

        return (
          <div key={dateKey}>
            <div className="px-4 py-2.5 bg-slate-50 border-y border-slate-100 sticky z-10 flex items-center gap-2">
              {isToday && (
                <span className="px-2 py-0.5 bg-orange-500 text-white text-[10px] font-bold rounded-full uppercase tracking-wide">
                  Today
                </span>
              )}
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {label}
              </span>
              <span className="text-[11px] text-slate-400">
                · {groups[dateKey].length} match{groups[dateKey].length !== 1 ? "es" : ""}
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {groups[dateKey].map((f) => (
                <FixtureCard
                  key={f.fixture_id}
                  fixture={f}
                  highlightTeamId={highlightTeamId}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
