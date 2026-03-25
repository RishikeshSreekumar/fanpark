"use client";
import { StandingWithTeam } from "@/types";

interface Props {
  myStanding: StandingWithTeam;
  allStandings: StandingWithTeam[];
}

export function NRRGapAlert({ myStanding, allStandings }: Props) {
  const sorted = [...allStandings].sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));
  const fifth = sorted[4]; // 5th place (0-indexed)
  const fourth = sorted[3]; // 4th place

  if (!fourth) return null;

  const myNrr = Number(myStanding.nrr);
  const myRank = myStanding.rank ?? 99;
  const inTop4 = myRank <= 4;

  if (inTop4) {
    // Only show for rank 4 — cushion over 5th place
    if (myRank === 4 && fifth) {
      const fifthNrr = Number(fifth.nrr);
      const cushion = myNrr - fifthNrr;
      return (
        <div
          className="flex items-center justify-between px-4 py-4 bg-white"
          style={{ borderLeft: "4px solid #16a34a" }}
        >
          <div>
            <div className="text-sm font-black text-slate-900 leading-tight">In the top 4</div>
            <div className="text-xs text-slate-500 mt-0.5">
              {cushion > 0
                ? `NRR cushion over 5th place`
                : "Tied on NRR — win big to stay safe"}
            </div>
          </div>
          <span
            className="text-4xl font-black tabular-nums shrink-0 ml-4"
            style={{ color: "#16a34a" }}
          >
            {cushion >= 0 ? "+" : ""}{cushion.toFixed(3)}
          </span>
        </div>
      );
    }
    return null; // Don't show for ranks 1–3
  }

  // Outside top 4 — amber alert
  const fourthNrr = Number(fourth.nrr);
  const gap = myNrr - fourthNrr; // negative value

  const actionLines: Record<number, string> = {
    5: "Win big — bat all 20 overs to close the gap",
    6: "Two big wins can lift you into contention",
    7: "Target 180+ in every innings to boost NRR",
    8: "Need wins and massive NRR swings to qualify",
    9: "Must win remaining games and hope for upsets",
    10: "Elimination scenarios forming — every run matters",
  };

  const action = actionLines[myRank] ?? "Win matches and improve NRR to qualify";

  return (
    <div
      className="flex items-center justify-between px-4 py-4 bg-white"
      style={{ borderLeft: "4px solid #F59E0B" }}
    >
      <div className="min-w-0 flex-1">
        <div className="text-sm font-black text-slate-900 leading-tight">Outside the top 4</div>
        <div className="text-xs text-slate-500 mt-0.5 leading-snug">{action}</div>
      </div>
      <span
        className="text-4xl font-black tabular-nums shrink-0 ml-4"
        style={{ color: "#F59E0B" }}
      >
        {gap.toFixed(3)}
      </span>
    </div>
  );
}
