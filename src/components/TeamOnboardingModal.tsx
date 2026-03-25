"use client";
import { useState } from "react";
import { IPL_TEAMS } from "./TeamSelector";

interface Props {
  onConfirm: (teamId: string) => void;
  initialTeam?: string | null;
}

function getTextColor(colorHex: string) {
  return colorHex === "#A9E8FD" || colorHex === "#FCBE07" ? "#1e293b" : "#ffffff";
}

export function TeamOnboardingModal({ onConfirm, initialTeam }: Props) {
  const [selected, setSelected] = useState<string | null>(initialTeam ?? null);

  const selectedTeamData = IPL_TEAMS.find((t) => t.team_id === selected);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-900 px-6 pt-6 pb-5">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center text-2xl">
              🏏
            </div>
            <div>
              <h2 className="text-white font-bold text-lg leading-tight font-display">Welcome to fanpark</h2>
              <p className="text-blue-300 text-xs">IPL 2026 · NRR Tracker</p>
            </div>
          </div>
          <p className="text-blue-200 text-sm mt-3">
            Pick your team to get a personalised dashboard with NRR analysis and upcoming fixtures.
          </p>
          <div className="h-[2px] bg-gradient-to-r from-orange-500 via-yellow-400 to-orange-400 mt-4" />
        </div>

        {/* Team grid */}
        <div className="px-5 pt-5 pb-4">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Choose your team
          </p>
          <div className="grid grid-cols-5 gap-2">
            {IPL_TEAMS.map((team) => {
              const isSelected = selected === team.team_id;
              const textColor = getTextColor(team.color_hex);
              return (
                <button
                  key={team.team_id}
                  onClick={() => setSelected(team.team_id)}
                  className={`flex flex-col items-center p-2.5 rounded-xl border-2 transition-all duration-150 ${
                    isSelected
                      ? "border-transparent scale-105 shadow-lg"
                      : "border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-white"
                  }`}
                  style={isSelected ? { backgroundColor: team.color_hex } : {}}
                  aria-label={team.name}
                >
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-bold shadow-sm mb-1 overflow-hidden"
                    style={{
                      backgroundColor: isSelected ? "rgba(255,255,255,0.25)" : team.color_hex,
                      color: textColor,
                    }}
                  >
                    {team.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={team.logo_url}
                        alt={team.team_id}
                        className="w-8 h-8 object-contain"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          (e.currentTarget.nextElementSibling as HTMLElement | null)?.removeAttribute("hidden");
                        }}
                      />
                    ) : null}
                    <span hidden={!!team.logo_url}>{team.short_name.slice(0, 2)}</span>
                  </div>
                  <span
                    className="text-[11px] font-bold leading-none"
                    style={isSelected ? { color: textColor } : { color: "#374151" }}
                  >
                    {team.short_name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="px-5 pb-6">
          <button
            onClick={() => selected && onConfirm(selected)}
            disabled={!selected}
            className="w-full py-3.5 rounded-xl font-bold text-white text-sm transition-all shadow-md disabled:shadow-none disabled:opacity-40"
            style={
              selected && selectedTeamData
                ? {
                    background: `linear-gradient(135deg, ${selectedTeamData.color_hex}, ${selectedTeamData.color_hex}cc)`,
                    color: getTextColor(selectedTeamData.color_hex),
                  }
                : { background: "#94a3b8" }
            }
          >
            {selectedTeamData
              ? `Go with ${selectedTeamData.name}! 🎉`
              : "Select your team to continue"}
          </button>
          <p className="text-center text-[11px] text-slate-400 mt-2.5">
            You can change this anytime from the dashboard
          </p>
        </div>
      </div>
    </div>
  );
}
