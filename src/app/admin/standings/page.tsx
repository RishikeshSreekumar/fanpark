"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Standing } from "@/types";
import { computeNRR } from "@/lib/nrr-engine";

export default function AdminStandingsPage() {
  const [standings, setStandings] = useState<Standing[]>([]);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase.from("standings").select("*").order("rank");
      if (data) setStandings(data);
    };
    load();
  }, []);

  const updateField = (teamId: string, field: keyof Standing, value: number | string) => {
    setStandings((prev) =>
      prev.map((s) => {
        if (s.team_id !== teamId) return s;
        const updated = { ...s, [field]: value };
        // Auto-recalculate NRR
        updated.nrr = computeNRR({
          team_id: updated.team_id,
          points: updated.points,
          runs_scored_total: updated.runs_scored_total,
          overs_faced_total: updated.overs_faced_total,
          runs_conceded_total: updated.runs_conceded_total,
          overs_bowled_total: updated.overs_bowled_total,
          nrr: 0,
        });
        return updated;
      })
    );
  };

  const handleSave = async () => {
    const supabase = createClient();
    for (const s of standings) {
      await supabase
        .from("standings")
        .update({
          points: s.points,
          matches_played: s.matches_played,
          wins: s.wins,
          losses: s.losses,
          no_results: s.no_results,
          runs_scored_total: s.runs_scored_total,
          overs_faced_total: s.overs_faced_total,
          runs_conceded_total: s.runs_conceded_total,
          overs_bowled_total: s.overs_bowled_total,
          nrr: s.nrr,
          updated_at: new Date().toISOString(),
        })
        .eq("team_id", s.team_id);
    }
    setStatus("Standings saved!");
  };

  return (
    <div>
      <h1 className="text-xl font-bold mb-6">Manage Standings</h1>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm border">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-3 py-2 text-left">Team</th>
              <th className="px-3 py-2">Pts</th>
              <th className="px-3 py-2">MP</th>
              <th className="px-3 py-2">W</th>
              <th className="px-3 py-2">L</th>
              <th className="px-3 py-2">NR</th>
              <th className="px-3 py-2">RS</th>
              <th className="px-3 py-2">OF</th>
              <th className="px-3 py-2">RC</th>
              <th className="px-3 py-2">OB</th>
              <th className="px-3 py-2">NRR (auto)</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((s) => (
              <tr key={s.team_id} className="border-b">
                <td className="px-3 py-2 font-bold">{s.team_id}</td>
                {(["points", "matches_played", "wins", "losses", "no_results",
                  "runs_scored_total", "overs_faced_total", "runs_conceded_total", "overs_bowled_total"] as const).map((field) => (
                  <td key={field} className="px-1 py-1">
                    <input
                      type="number"
                      step="0.1"
                      className="w-16 border rounded px-1 py-0.5 text-xs"
                      value={s[field] as number}
                      onChange={(e) => updateField(s.team_id, field, parseFloat(e.target.value))}
                    />
                  </td>
                ))}
                <td className="px-3 py-2 font-mono text-xs">
                  {s.nrr >= 0 ? "+" : ""}{Number(s.nrr).toFixed(4)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        onClick={handleSave}
        className="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700"
      >
        Save All Standings
      </button>
      {status && <p className="mt-2 text-green-600 text-sm">{status}</p>}
    </div>
  );
}
