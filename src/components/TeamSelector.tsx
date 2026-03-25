"use client";
import { Team } from "@/types";

const IPL_TEAMS: Team[] = [
  { team_id: "CSK", name: "Chennai Super Kings", short_name: "CSK", color_hex: "#FCBE07", logo_url: "https://scores.iplt20.com/ipl/teamlogos/CSK.png" },
  { team_id: "MI", name: "Mumbai Indians", short_name: "MI", color_hex: "#005DA0", logo_url: "https://scores.iplt20.com/ipl/teamlogos/MI.png" },
  { team_id: "RCB", name: "Royal Challengers Bengaluru", short_name: "RCB", color_hex: "#E52520", logo_url: "https://scores.iplt20.com/ipl/teamlogos/RCB.png" },
  { team_id: "KKR", name: "Kolkata Knight Riders", short_name: "KKR", color_hex: "#3A225D", logo_url: "https://scores.iplt20.com/ipl/teamlogos/KKR.png" },
  { team_id: "SRH", name: "Sunrisers Hyderabad", short_name: "SRH", color_hex: "#FF8221", logo_url: "https://scores.iplt20.com/ipl/teamlogos/SRH.png" },
  { team_id: "DC", name: "Delhi Capitals", short_name: "DC", color_hex: "#282968", logo_url: "https://scores.iplt20.com/ipl/teamlogos/DC.png" },
  { team_id: "RR", name: "Rajasthan Royals", short_name: "RR", color_hex: "#224D9C", logo_url: "https://scores.iplt20.com/ipl/teamlogos/RR.png" },
  { team_id: "PBKS", name: "Punjab Kings", short_name: "PBKS", color_hex: "#AA4545", logo_url: "https://scores.iplt20.com/ipl/teamlogos/PBKS.png" },
  { team_id: "GT", name: "Gujarat Titans", short_name: "GT", color_hex: "#1B2133", logo_url: "https://scores.iplt20.com/ipl/teamlogos/GT.png" },
  { team_id: "LSG", name: "Lucknow Super Giants", short_name: "LSG", color_hex: "#A9E8FD", logo_url: "https://scores.iplt20.com/ipl/teamlogos/LSG.png" },
];

interface Props {
  value: string | null;
  onChange: (teamId: string) => void;
}

export function TeamSelector({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-4">
      {IPL_TEAMS.map((team) => {
        const isSelected = value === team.team_id;
        const textColor = team.color_hex === "#A9E8FD" || team.color_hex === "#FCBE07" ? "#1e293b" : "#ffffff";
        return (
          <button
            key={team.team_id}
            onClick={() => onChange(team.team_id)}
            className={`relative flex flex-col items-center p-3 rounded-xl border-2 transition-all duration-150 group ${
              isSelected
                ? "border-transparent shadow-lg scale-105"
                : "border-slate-200 hover:border-slate-300 hover:shadow-sm bg-white"
            }`}
            style={isSelected ? { backgroundColor: team.color_hex, borderColor: team.color_hex } : {}}
          >
            {isSelected && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-white/30 flex items-center justify-center">
                <span className="text-[10px]" style={{ color: textColor }}>✓</span>
              </span>
            )}
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm mb-1.5 shadow-md transition-transform group-hover:scale-110 overflow-hidden ${
                isSelected ? "scale-110" : ""
              }`}
              style={{
                backgroundColor: isSelected ? "rgba(255,255,255,0.25)" : team.color_hex,
                color: textColor,
              }}
            >
              {team.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={team.logo_url}
                  alt={team.short_name}
                  className="w-full h-full object-contain p-0.5"
                  onError={(e) => {
                    const img = e.currentTarget as HTMLImageElement;
                    img.style.display = "none";
                    const sib = img.nextElementSibling as HTMLElement | null;
                    if (sib) sib.removeAttribute("hidden");
                  }}
                />
              ) : null}
              <span hidden={!!team.logo_url} style={{ color: textColor }}>
                {team.short_name.slice(0, 2)}
              </span>
            </div>
            <span
              className={`text-xs font-bold tracking-wide ${
                isSelected ? "" : "text-slate-700"
              }`}
              style={isSelected ? { color: textColor } : {}}
            >
              {team.short_name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export { IPL_TEAMS };
