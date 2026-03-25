"use client";
import { StandingWithTeam } from "@/types";
import { IPL_TEAMS } from "@/components/TeamSelector";

function getLogo(teamId: string): string | undefined {
  return IPL_TEAMS.find((t) => t.team_id === teamId)?.logo_url;
}

const ORDINALS = ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"];

const TEAM_PHRASES: Record<string, { phrase: string; translation?: string }> = {
  CSK: { phrase: "Whistle Podu!", translation: "Let the whistle blow" },
  MI: { phrase: "Aala Re Aala!", translation: "Here they come!" },
  RCB: { phrase: "Ee Saala Cup Namdu!", translation: "This year, the cup is ours" },
  KKR: { phrase: "Korbo Lorbo Jeetbo!", translation: "We'll do, fight & win" },
  SRH: { phrase: "Rise Up Hyderabad!", translation: "Orange Army, rise!" },
  DC: { phrase: "Roar Macha, Delhi!", translation: "Make them roar" },
  RR: { phrase: "Halla Bol Royals!", translation: "Attack, Royals, attack!" },
  PBKS: { phrase: "Sadda Punjab!", translation: "Our Punjab!" },
  GT: { phrase: "Aava De, Titans!", translation: "Come on, let's go!" },
  LSG: { phrase: "Lucknow Lucknow!", translation: "Super Giants unite!" },
};

export function TeamIdentityBar({
  standing,
  onChangeTeam,
}: {
  standing: StandingWithTeam;
  onChangeTeam?: () => void;
}) {
  const { team, rank, nrr, points, wins, losses, no_results, matches_played } = standing;
  const nrrValue = Number(nrr);
  const nrrPositive = nrrValue >= 0;
  const nrrDisplay = `${nrrPositive ? "+" : ""}${nrrValue.toFixed(3)}`;
  const logoUrl = getLogo(team.team_id);
  const currentRank = rank ?? 0;
  const inPlayoffs = currentRank > 0 && currentRank <= 4;

  const record = [
    wins > 0 ? `${wins}W` : null,
    losses > 0 ? `${losses}L` : null,
    no_results > 0 ? `${no_results}NR` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const teamPhrase = TEAM_PHRASES[team.team_id];

  return (
    <div>
      {/* Main identity row */}
      <div className="flex items-center gap-3 px-4 pt-3 pb-2">
        {/* Crest */}
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center overflow-hidden shrink-0"
          style={{ backgroundColor: `${team.color_hex}22` }}
        >
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={team.short_name} className="w-11 h-11 object-contain" />
          ) : (
            <span className="text-sm font-bold" style={{ color: team.color_hex }}>
              {team.short_name.slice(0, 2)}
            </span>
          )}
        </div>

        {/* Name stack */}
        <div className="flex-1 min-w-0">
          <div className="text-2xl font-black leading-none tracking-tight text-slate-900">
            {team.short_name}
          </div>
          <div className="text-[11px] text-slate-400 leading-none mt-0.5 truncate">{team.name}</div>
        </div>

        {/* Stats cluster */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Rank — large, team color */}
          <div className="text-center">
            <div
              className="text-3xl font-black leading-none tabular-nums"
              style={{ color: team.color_hex }}
            >
              #{currentRank || "–"}
            </div>
            <div className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mt-0.5">
              Rank
            </div>
          </div>

          {/* Divider */}
          <div className="w-px h-8 bg-slate-100" />

          {/* Points + record */}
          <div className="text-center">
            <div className="text-3xl font-black leading-none tabular-nums text-slate-800">
              {points}
            </div>
            <div className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mt-0.5">
              Pts
            </div>
          </div>

          {/* Change button */}
          {onChangeTeam && (
            <button
              onClick={onChangeTeam}
              className="text-[11px] text-slate-400 hover:text-slate-600 border border-slate-200 bg-white rounded-lg px-2.5 py-1.5 hover:bg-slate-50 transition-colors leading-none"
            >
              Change
            </button>
          )}
        </div>
      </div>

      {/* Team catchphrase banner */}
      {teamPhrase && (
        <div
          className="mx-4 mb-2 px-3 py-2 rounded-xl flex items-center gap-2"
          style={{ backgroundColor: `${team.color_hex}18`, borderLeft: `3px solid ${team.color_hex}` }}
        >
          <span
            className="text-sm font-black tracking-tight leading-none"
            style={{ color: team.color_hex }}
          >
            {teamPhrase.phrase}
          </span>
          {teamPhrase.translation && (
            <span className="text-[11px] text-slate-400 font-medium italic leading-none">
              — {teamPhrase.translation}
            </span>
          )}
        </div>
      )}

      {/* Record + NRR row */}
      <div className="flex items-center gap-2 px-4 pb-2.5">
        {/* Played */}
        <span className="text-[11px] text-slate-400 font-medium">
          {matches_played}M
        </span>
        {record && (
          <>
            <span className="text-slate-200">·</span>
            <span className="text-[11px] font-bold text-slate-600">{record}</span>
          </>
        )}
        <span className="text-slate-200">·</span>
        {/* NRR */}
        <span
          className="text-[11px] font-black tabular-nums"
          style={{ color: nrrPositive ? "#15803d" : "#dc2626" }}
        >
          NRR {nrrDisplay}
        </span>
        {/* Playoff badge */}
        <div className="ml-auto">
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded-full"
            style={{
              backgroundColor: inPlayoffs ? "#dcfce7" : "#fef3c7",
              color: inPlayoffs ? "#15803d" : "#92400e",
            }}
          >
            {inPlayoffs ? "Playoff zone" : "Outside top 4"}
          </span>
        </div>
      </div>

      {/* Position track */}
      <div className="px-4 pb-3">
        <div className="flex items-end gap-0.5 h-3">
          {Array.from({ length: 10 }, (_, i) => {
            const pos = i + 1;
            const isCurrent = pos === currentRank;
            const isPlayoffZone = pos <= 4;
            return (
              <div
                key={pos}
                className="flex-1 rounded-sm transition-all duration-300"
                style={{
                  height: isCurrent ? "100%" : isPlayoffZone ? "55%" : "35%",
                  backgroundColor: isCurrent
                    ? team.color_hex
                    : isPlayoffZone
                    ? `${team.color_hex}40`
                    : "#e2e8f0",
                }}
              />
            );
          })}
        </div>
        <div className="flex items-center mt-1">
          {Array.from({ length: 10 }, (_, i) => {
            const pos = i + 1;
            const isCurrent = pos === currentRank;
            return (
              <div key={pos} className="flex-1 flex justify-center">
                <span
                  className="text-[8px] tabular-nums"
                  style={{
                    color: isCurrent ? team.color_hex : pos <= 4 ? "#94a3b8" : "#cbd5e1",
                    fontWeight: isCurrent ? 900 : 600,
                  }}
                >
                  {pos}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
