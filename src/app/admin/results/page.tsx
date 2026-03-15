"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const IPL_TEAM_IDS = ["CSK", "MI", "RCB", "KKR", "SRH", "DC", "RR", "PBKS", "GT", "LSG"];

export default function AdminResultsPage() {
  const [fixtureId, setFixtureId] = useState("");
  const [winnerTeam, setWinnerTeam] = useState("");
  const [loserTeam, setLoserTeam] = useState("");
  const [winType, setWinType] = useState<"runs" | "wickets" | "tie" | "super_over">("runs");
  const [winMargin, setWinMargin] = useState(0);
  const [teamARuns, setTeamARuns] = useState(0);
  const [teamAOvers, setTeamAOvers] = useState(20);
  const [teamAAllout, setTeamAAllout] = useState(false);
  const [teamBRuns, setTeamBRuns] = useState(0);
  const [teamBOvers, setTeamBOvers] = useState(20);
  const [teamBAllout, setTeamBAllout] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();

    const { error } = await supabase.from("match_results").insert({
      fixture_id: fixtureId,
      winning_team_id: winnerTeam,
      losing_team_id: loserTeam,
      win_type: winType,
      win_margin: winMargin,
      team_a_runs: teamARuns,
      team_a_overs: teamAOvers,
      team_a_allout: teamAAllout,
      team_b_runs: teamBRuns,
      team_b_overs: teamBOvers,
      team_b_allout: teamBAllout,
    });

    if (error) {
      setStatus(`Error: ${error.message}`);
    } else {
      // Update fixture status
      await supabase
        .from("fixtures")
        .update({ status: "completed", result_entered: true })
        .eq("fixture_id", fixtureId);
      setStatus("Result saved successfully!");
    }
  };

  return (
    <div className="max-w-xl">
      <h1 className="text-xl font-bold mb-6">Enter Match Result</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Fixture ID</label>
          <input
            className="w-full border rounded px-3 py-2"
            value={fixtureId}
            onChange={(e) => setFixtureId(e.target.value)}
            placeholder="e.g. IPL2025-M34"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Winning Team</label>
            <select
              className="w-full border rounded px-3 py-2"
              value={winnerTeam}
              onChange={(e) => setWinnerTeam(e.target.value)}
              required
            >
              <option value="">Select...</option>
              {IPL_TEAM_IDS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Losing Team</label>
            <select
              className="w-full border rounded px-3 py-2"
              value={loserTeam}
              onChange={(e) => setLoserTeam(e.target.value)}
              required
            >
              <option value="">Select...</option>
              {IPL_TEAM_IDS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Win Type</label>
            <select
              className="w-full border rounded px-3 py-2"
              value={winType}
              onChange={(e) => setWinType(e.target.value as typeof winType)}
            >
              <option value="runs">Runs</option>
              <option value="wickets">Wickets</option>
              <option value="tie">Tie</option>
              <option value="super_over">Super Over</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Win Margin</label>
            <input
              type="number"
              className="w-full border rounded px-3 py-2"
              value={winMargin}
              onChange={(e) => setWinMargin(parseInt(e.target.value))}
            />
          </div>
        </div>

        <div className="border rounded-lg p-4 space-y-3">
          <p className="font-medium text-sm">Team A Innings</p>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-gray-500">Runs</label>
              <input type="number" className="w-full border rounded px-2 py-1 text-sm" value={teamARuns}
                onChange={(e) => setTeamARuns(parseInt(e.target.value))} />
            </div>
            <div>
              <label className="text-xs text-gray-500">Overs</label>
              <input type="number" step="0.1" className="w-full border rounded px-2 py-1 text-sm" value={teamAOvers}
                onChange={(e) => setTeamAOvers(parseFloat(e.target.value))} />
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-1 text-sm">
                <input type="checkbox" checked={teamAAllout} onChange={(e) => setTeamAAllout(e.target.checked)} />
                All-out
              </label>
            </div>
          </div>
        </div>

        <div className="border rounded-lg p-4 space-y-3">
          <p className="font-medium text-sm">Team B Innings</p>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-gray-500">Runs</label>
              <input type="number" className="w-full border rounded px-2 py-1 text-sm" value={teamBRuns}
                onChange={(e) => setTeamBRuns(parseInt(e.target.value))} />
            </div>
            <div>
              <label className="text-xs text-gray-500">Overs</label>
              <input type="number" step="0.1" className="w-full border rounded px-2 py-1 text-sm" value={teamBOvers}
                onChange={(e) => setTeamBOvers(parseFloat(e.target.value))} />
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-1 text-sm">
                <input type="checkbox" checked={teamBAllout} onChange={(e) => setTeamBAllout(e.target.checked)} />
                All-out
              </label>
            </div>
          </div>
        </div>

        <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700">
          Save Result
        </button>
        {status && (
          <p className={`text-sm ${status.startsWith("Error") ? "text-red-600" : "text-green-600"}`}>{status}</p>
        )}
      </form>
    </div>
  );
}
