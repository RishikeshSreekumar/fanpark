"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-fetch";

const IPL_TEAMS = ["CSK", "MI", "RCB", "KKR", "SRH", "DC", "RR", "PBKS", "GT", "LSG"];

interface PlayerRow {
  player_id: string;
  team_id: string;
  player_name: string;
  matches: number;
  season_runs: number;
  season_sixes: number;
  strike_rate: string;
  season_wickets: number;
  economy: string;
  bowling_avg: string;
  _isNew?: boolean;
}

const emptyRow = (): PlayerRow => ({
  player_id: "",
  team_id: "",
  player_name: "",
  matches: 0,
  season_runs: 0,
  season_sixes: 0,
  strike_rate: "",
  season_wickets: 0,
  economy: "",
  bowling_avg: "",
  _isNew: true,
});

export default function AdminPlayerStatsPage() {
  const [rows, setRows] = useState<PlayerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [teamFilter, setTeamFilter] = useState<string>("all");
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  };

  const load = async (team?: string) => {
    setLoading(true);
    const url = team && team !== "all" ? `/api/admin/player-stats?team=${team}` : "/api/admin/player-stats";
    const data = await adminFetch(url).then((r) => r.json());
    if (Array.isArray(data)) {
      setRows(
        data.map((p) => ({
          player_id: p.player_id,
          team_id: p.team_id,
          player_name: p.player_name,
          matches: p.matches ?? 0,
          season_runs: p.season_runs ?? 0,
          season_sixes: p.season_sixes ?? 0,
          strike_rate: p.strike_rate != null ? String(p.strike_rate) : "",
          season_wickets: p.season_wickets ?? 0,
          economy: p.economy != null ? String(p.economy) : "",
          bowling_avg: p.bowling_avg != null ? String(p.bowling_avg) : "",
          _isNew: false,
        }))
      );
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateRow = (idx: number, field: keyof PlayerRow, value: string | number) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: value } : r)));
  };

  const addRow = () => setRows((prev) => [...prev, emptyRow()]);

  const removeRow = (idx: number) => setRows((prev) => prev.filter((_, i) => i !== idx));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rows.length === 0) return;

    const payload = rows.map((r) => ({
      player_id: r.player_id.trim(),
      team_id: r.team_id,
      player_name: r.player_name.trim(),
      matches: Number(r.matches),
      season_runs: Number(r.season_runs),
      season_sixes: Number(r.season_sixes),
      strike_rate: r.strike_rate !== "" ? Number(r.strike_rate) : null,
      season_wickets: Number(r.season_wickets),
      economy: r.economy !== "" ? Number(r.economy) : null,
      bowling_avg: r.bowling_avg !== "" ? Number(r.bowling_avg) : null,
    }));

    const missing = payload.filter((r) => !r.player_id || !r.team_id || !r.player_name);
    if (missing.length) {
      showToast("player_id, team, and name are required for every row.", false);
      return;
    }

    setSaving(true);
    const res = await adminFetch("/api/admin/player-stats", { method: "POST", body: JSON.stringify(payload) });
    setSaving(false);

    if (res.ok) {
      const data = await res.json();
      showToast(`Saved ${data.count} player stat${data.count !== 1 ? "s" : ""}.`);
      load(teamFilter);
    } else {
      const data = await res.json();
      showToast(data.error ?? "Failed to save.", false);
    }
  };

  const filteredRows = teamFilter === "all" ? rows : rows.filter((r) => r.team_id === teamFilter);

  return (
    <div>
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${toast.ok ? "bg-green-600" : "bg-red-600"}`}>
          {toast.msg}
        </div>
      )}

      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Player Stats</h1>
          <p className="text-sm text-slate-500 mt-0.5">{rows.length} players · player_id must be stable (e.g. kkr-rinku-singh)</p>
        </div>
        <button
          onClick={addRow}
          className="flex items-center gap-2 bg-slate-900 hover:bg-slate-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add Player
        </button>
      </div>

      {/* Team filter */}
      <div className="flex gap-2 mb-5 flex-wrap mt-4">
        <button
          onClick={() => { setTeamFilter("all"); load("all"); }}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${teamFilter === "all" ? "bg-slate-900 text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"}`}
        >
          All Teams
        </button>
        {IPL_TEAMS.map((t) => (
          <button
            key={t}
            onClick={() => { setTeamFilter(t); load(t); }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${teamFilter === t ? "bg-slate-900 text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-slate-400 text-sm py-8 text-center">Loading…</div>
      ) : (
        <form onSubmit={handleSubmit}>
          {/* Desktop table */}
          <div className="hidden lg:block bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    {["player_id", "team", "name", "M", "Runs", "6s", "SR", "Wkts", "Eco", "Avg", ""].map((h) => (
                      <th key={h} className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(teamFilter === "all" ? rows : filteredRows).map((row, idx) => (
                    <tr key={idx} className={`hover:bg-slate-50/50 ${row._isNew ? "bg-green-50/50" : ""}`}>
                      <td className="px-3 py-2">
                        <input className="border border-slate-200 rounded-lg px-2 py-1 text-xs w-40 focus:outline-none focus:ring-2 focus:ring-orange-400"
                          placeholder="kkr-rinku-singh" value={row.player_id} onChange={(e) => updateRow(idx, "player_id", e.target.value)} required />
                      </td>
                      <td className="px-3 py-2">
                        <select className="border border-slate-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-orange-400" value={row.team_id} onChange={(e) => updateRow(idx, "team_id", e.target.value)} required>
                          <option value="">–</option>
                          {IPL_TEAMS.map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <input className="border border-slate-200 rounded-lg px-2 py-1 text-xs w-36 focus:outline-none focus:ring-2 focus:ring-orange-400"
                          placeholder="Rinku Singh" value={row.player_name} onChange={(e) => updateRow(idx, "player_name", e.target.value)} required />
                      </td>
                      {(["matches", "season_runs", "season_sixes", "strike_rate", "season_wickets", "economy", "bowling_avg"] as (keyof PlayerRow)[]).map((field) => (
                        <td key={field} className="px-2 py-2">
                          <input type="number" step="0.01" className="border border-slate-200 rounded-lg px-2 py-1 text-xs w-16 focus:outline-none focus:ring-2 focus:ring-orange-400"
                            value={row[field] as string | number} onChange={(e) => updateRow(idx, field, e.target.value)} />
                        </td>
                      ))}
                      <td className="px-2 py-2">
                        <button type="button" onClick={() => removeRow(idx)} className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile: card per player */}
          <div className="lg:hidden space-y-3">
            {(teamFilter === "all" ? rows : filteredRows).map((row, idx) => (
              <div key={idx} className={`bg-white border rounded-xl p-4 space-y-3 ${row._isNew ? "border-green-300" : "border-slate-200"}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase">{row._isNew ? "New player" : row.player_name || "Player"}</span>
                  <button type="button" onClick={() => removeRow(idx)} className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Player ID</label>
                    <input className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                      placeholder="kkr-rinku-singh" value={row.player_id} onChange={(e) => updateRow(idx, "player_id", e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Team</label>
                    <select className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={row.team_id} onChange={(e) => updateRow(idx, "team_id", e.target.value)}>
                      <option value="">–</option>
                      {IPL_TEAMS.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs text-slate-500 mb-1">Player Name</label>
                    <input className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                      placeholder="Rinku Singh" value={row.player_name} onChange={(e) => updateRow(idx, "player_name", e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Matches</label>
                    <input type="number" className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={row.matches} onChange={(e) => updateRow(idx, "matches", e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Runs</label>
                    <input type="number" className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={row.season_runs} onChange={(e) => updateRow(idx, "season_runs", e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Sixes</label>
                    <input type="number" className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={row.season_sixes} onChange={(e) => updateRow(idx, "season_sixes", e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Strike Rate</label>
                    <input type="number" step="0.01" className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={row.strike_rate} onChange={(e) => updateRow(idx, "strike_rate", e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Wickets</label>
                    <input type="number" className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={row.season_wickets} onChange={(e) => updateRow(idx, "season_wickets", e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Economy</label>
                    <input type="number" step="0.01" className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={row.economy} onChange={(e) => updateRow(idx, "economy", e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Bowling Avg</label>
                    <input type="number" step="0.01" className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={row.bowling_avg} onChange={(e) => updateRow(idx, "bowling_avg", e.target.value)} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {rows.length === 0 && !loading && (
            <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-slate-400 text-sm">
              No players yet. Click &ldquo;Add Player&rdquo; to get started.
            </div>
          )}

          <div className="flex items-center gap-3 mt-5">
            <button
              type="button"
              onClick={addRow}
              className="px-4 py-2.5 border border-dashed border-slate-300 rounded-xl text-sm text-slate-500 hover:border-slate-400 hover:text-slate-700 transition"
            >
              + Add row
            </button>
            <button
              type="submit"
              disabled={saving || rows.length === 0}
              className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white rounded-xl font-semibold text-sm transition"
            >
              {saving ? "Saving…" : "Save All"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
