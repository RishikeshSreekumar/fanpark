"use client";
import { Fixture } from "@/types";
import { IPL_TEAMS } from "./TeamSelector";

interface Props {
  fixtures: Fixture[];
  highlightTeamId?: string;
  grouped?: boolean;
}

export function getTeam(teamId: string) {
  return IPL_TEAMS.find((t) => t.team_id === teamId);
}

function getTextColor(colorHex: string) {
  return colorHex === "#A9E8FD" || colorHex === "#FCBE07" ? "#1e293b" : "#ffffff";
}

/** Returns true for day match, false for night, null if time unknown */
function isDayMatch(matchDate: string): boolean | null {
  const d = new Date(matchDate);
  if (isNaN(d.getTime())) return null;
  // Check if meaningful time is encoded (not midnight UTC)
  const hasTime = matchDate.includes("T") && d.getUTCHours() !== 0;
  if (!hasTime) return null;
  // IPL day matches ~15:30 IST = ~10:00 UTC; night matches ~19:30 IST = ~14:00 UTC
  return d.getUTCHours() < 12;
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

export function TeamLogoCircle({
  teamId,
  size = "md",
}: {
  teamId: string;
  size?: "sm" | "md" | "lg";
}) {
  const team = getTeam(teamId);
  const dims = size === "lg" ? "w-10 h-10" : size === "md" ? "w-8 h-8" : "w-7 h-7";
  const fontSize = size === "lg" ? "text-xs" : "text-[11px]";
  const fallbackText = teamId.slice(0, 2);
  const textColor = team ? getTextColor(team.color_hex) : "#fff";

  return (
    <div
      className={`${dims} rounded-full flex items-center justify-center ${fontSize} font-black shadow-sm shrink-0 overflow-hidden ring-2 ring-white`}
      style={{ backgroundColor: team?.color_hex ?? "#94a3b8" }}
    >
      {team?.logo_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={team.logo_url}
          alt={teamId}
          className="w-full h-full object-contain p-0.5"
          onError={(e) => {
            const img = e.currentTarget as HTMLImageElement;
            img.style.display = "none";
            const sibling = img.nextElementSibling as HTMLElement | null;
            if (sibling) sibling.removeAttribute("hidden");
          }}
        />
      ) : null}
      <span
        hidden={!!team?.logo_url}
        style={{ color: textColor }}
      >
        {fallbackText}
      </span>
    </div>
  );
}

function FixtureCard({
  fixture,
  highlightTeamId,
  id,
}: {
  fixture: Fixture;
  highlightTeamId?: string;
  id?: string;
}) {
  const status = statusConfig[fixture.status];
  const countdown = fixture.status === "scheduled" ? getCountdown(fixture.match_date) : null;
  const isHighlighted =
    highlightTeamId &&
    (fixture.team_a_id === highlightTeamId ||
      fixture.team_b_id === highlightTeamId);
  const dayNight = isDayMatch(fixture.match_date);

  return (
    <div
      id={id}
      className={`flex items-stretch transition-colors ${
        isHighlighted ? "bg-blue-50/50" : "hover:bg-slate-50/80"
      }`}
    >
      {/* Left accent stripe */}
      <div
        className="w-1 shrink-0 rounded-r-full my-2 ml-1"
        style={{ backgroundColor: status.accent, opacity: 0.7 }}
      />

      <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-3 sm:py-3.5 flex-1 min-w-0">
        {/* Date + day/night */}
        <div className="w-10 sm:w-12 shrink-0 text-center">
          <div className="text-sm font-bold text-slate-700 leading-none">
            {new Date(fixture.match_date).toLocaleDateString("en-IN", { day: "numeric" })}
          </div>
          <div className="text-[11px] text-slate-500 uppercase tracking-wide mt-0.5">
            {new Date(fixture.match_date).toLocaleDateString("en-IN", { month: "short" })}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            {new Date(fixture.match_date).toLocaleDateString("en-IN", { weekday: "short" })}
          </div>
          {dayNight !== null && (
            <div className="text-sm mt-1" title={dayNight ? "Day match" : "Night match"}>
              {dayNight ? "☀️" : "🌙"}
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="w-px h-10 bg-slate-200 shrink-0" />

        {/* Teams */}
        <div className="flex-1 flex items-center gap-1 min-w-0">
          <div className="flex-1 min-w-0">
            <TeamPill
              teamId={fixture.team_a_id}
              highlighted={highlightTeamId === fixture.team_a_id}
            />
          </div>
          <span className="text-slate-300 text-xs font-bold shrink-0 px-0.5">vs</span>
          <div className="flex-1 min-w-0">
            <TeamPill
              teamId={fixture.team_b_id}
              highlighted={highlightTeamId === fixture.team_b_id}
            />
          </div>
        </div>

        {/* Right meta */}
        <div className="shrink-0 text-right max-w-[80px] sm:max-w-none">
          {fixture.status === "completed" && fixture.result ? (
            <div>
              <div className="flex items-center justify-end gap-1 mb-0.5">
                {fixture.result.winning_team_id && <TeamLogoCircle teamId={fixture.result.winning_team_id} size="sm" />}
                <span className="text-xs font-bold text-slate-700 truncate">
                  {fixture.result.winning_team_id ?? "No Result"}
                </span>
              </div>
              <div className="text-[10px] text-green-600 font-semibold">
                {fixture.result.win_type === "runs"
                  ? `by ${fixture.result.win_margin} runs`
                  : fixture.result.win_type === "wickets"
                  ? `by ${fixture.result.win_margin} wkts`
                  : "Tie / Super Over"}
              </div>
            </div>
          ) : (
            <>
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function TeamPill({
  teamId,
  highlighted,
}: {
  teamId: string;
  highlighted: boolean;
}) {
  return (
    <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
      <div className="shrink-0">
        <TeamLogoCircle teamId={teamId} size="sm" />
      </div>
      <span
        className={`text-xs sm:text-sm font-bold truncate ${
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

  // Find the first upcoming fixture for scroll targeting
  const firstUpcomingId = fixtures.find((f) => f.status === "scheduled")?.fixture_id;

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
            </div>
            <div className="divide-y divide-slate-100">
              {groups[dateKey].map((f) => (
                <FixtureCard
                  key={f.fixture_id}
                  fixture={f}
                  highlightTeamId={highlightTeamId}
                  id={f.fixture_id === firstUpcomingId ? "next-match" : undefined}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
