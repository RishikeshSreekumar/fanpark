"use client";
import Link from "next/link";
import { Fixture, H2HRecord } from "@/types";
import { IPL_TEAMS } from "@/components/TeamSelector";

function getLogo(teamId: string): string | undefined {
  return IPL_TEAMS.find((t) => t.team_id === teamId)?.logo_url;
}

function getTeamName(teamId: string): string {
  return IPL_TEAMS.find((t) => t.team_id === teamId)?.name ?? teamId;
}

function TeamSide({ teamId }: { teamId: string }) {
  const logoUrl = getLogo(teamId);
  return (
    <div className="flex flex-col items-center gap-2 w-20 shrink-0">
      <div className="w-14 h-14 rounded-full bg-white/15 flex items-center justify-center overflow-hidden">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt={teamId} className="w-12 h-12 object-contain" />
        ) : (
          <span className="text-lg font-black text-white">{teamId.slice(0, 2)}</span>
        )}
      </div>
      <span className="text-sm font-black text-white tracking-wide">{teamId}</span>
    </div>
  );
}

interface Props {
  fixture: Fixture;
  myTeamId: string;
  h2h: H2HRecord | null;
  onShare?: () => void;
}

export function NextFixtureCard({ fixture, myTeamId, h2h, onShare }: Props) {
  const opponentId = fixture.team_a_id === myTeamId ? fixture.team_b_id : fixture.team_a_id;
  const myTeamMeta = IPL_TEAMS.find((t) => t.team_id === myTeamId);
  const teamColor = myTeamMeta?.color_hex ?? "#1e293b";

  const dateLabel = new Date(fixture.match_date).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  const h2hLabel = h2h && h2h.total > 0
    ? `${myTeamId} ${h2h.myWins} – ${h2h.theirWins} ${opponentId}`
    : null;
  const h2hSubLabel = h2h?.seasonsLabel ?? null;

  const predictHref = `/calculator?fixture=${fixture.fixture_id}`;

  return (
    <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: teamColor }}>
      {/* Header row */}
      <div className="px-4 pt-2 pb-1 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-white/50">
          Next fixture
        </span>
        {onShare && (
          <button
            onClick={onShare}
            className="flex items-center gap-1 text-[10px] font-bold text-white/50 hover:text-white/80 transition-colors"
          >
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            Share
          </button>
        )}
      </div>

      {/* Teams row — symmetric */}
      <div className="flex items-center px-4 gap-2">
        <TeamSide teamId={myTeamId} />

        {/* Centre */}
        <div className="flex-1 flex flex-col items-center gap-1 min-w-0">
          <span className="text-4xl font-black text-white leading-none">VS</span>
          <span className="text-sm font-bold text-white/80 leading-tight text-center">
            {getTeamName(opponentId)}
          </span>
          <span className="text-[10px] text-white/50 text-center leading-tight">
            {dateLabel}{fixture.venue ? ` · ${fixture.venue}` : ""}
          </span>
          {h2hLabel && (
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-[11px] font-black tracking-wide text-white/70 text-center">
                H2H: {h2hLabel}
              </span>
              {h2hSubLabel && (
                <span className="text-[9px] font-medium text-white/35 text-center uppercase tracking-wider">
                  {h2hSubLabel}
                </span>
              )}
            </div>
          )}
        </div>

        <TeamSide teamId={opponentId} />
      </div>

      {/* Predict button — full width, centred below the teams */}
      <div className="px-4 pb-4 pt-3 flex justify-center">
        <Link
          href={predictHref}
          className="inline-flex items-center gap-1.5 text-sm font-black px-6 py-2 rounded-full text-slate-900 hover:opacity-90 transition-opacity"
          style={{ backgroundColor: "#FCBE07" }}
        >
          Predict this match →
        </Link>
      </div>
    </div>
  );
}
