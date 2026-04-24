"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-fetch";
import { Standing } from "@/types";
import { computeNRR } from "@/lib/nrr-engine";

const FIELDS: { key: keyof Standing; label: string; short: string }[] = [
  { key: "points", label: "Points", short: "Pts" },
  { key: "matches_played", label: "Matches Played", short: "MP" },
  { key: "wins", label: "Wins", short: "W" },
  { key: "losses", label: "Losses", short: "L" },
  { key: "no_results", label: "No Results", short: "NR" },
  { key: "runs_scored_total", label: "Runs Scored", short: "RS" },
  { key: "overs_faced_total", label: "Overs Faced", short: "OF" },
  { key: "runs_conceded_total", label: "Runs Conceded", short: "RC" },
  { key: "overs_bowled_total", label: "Overs Bowled", short: "OB" },
];

export default function AdminStandingsPage() {
  const [standings, setStandings] = useState<Standing[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [recomputing, setRecomputing] = useState(false);
  const [editTeam, setEditTeam] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    adminFetch("/api/admin/standings")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setStandings(data);
        setLoading(false);
      });
  }, []);

  const updateField = (teamId: string, field: keyof Standing, value: number) => {
    setStandings((prev) =>
      prev.map((s) => {
        if (s.team_id !== teamId) return s;
        const updated = { ...s, [field]: value };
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

  const handleRecompute = async () => {
    setRecomputing(true);
    const res = await adminFetch("/api/admin/standings/recompute", { method: "POST" });
    setRecomputing(false);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.standings)) {
        setStandings(data.standings);
      }
      showToast("Standings recomputed from match results!");
    } else {
      const data = await res.json().catch(() => ({}));
      showToast((data as { error?: string }).error ?? "Failed to recompute standings.", false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await adminFetch("/api/admin/standings", { method: "PUT", body: JSON.stringify(standings) });
    setSaving(false);
    showToast(res.ok ? "Standings saved!" : "Failed to save standings.", res.ok);
    setEditTeam(null);
  };

  const sorted = [...standings].sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));

  return (
    <div>
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${toast.ok ? "bg-green-600" : "bg-red-600"}`}>
          {toast.msg}
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Standings</h1>
          <p className="text-sm text-slate-500 mt-0.5">Click a team row to edit. NRR is auto-calculated.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleRecompute}
            disabled={recomputing || loading}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition"
          >
            {recomputing ? "Recomputing…" : "Recompute from Results"}
          </button>
          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition"
          >
            {saving ? "Saving…" : "Save All"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-slate-400 text-sm py-8 text-center">Loading…</div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden lg:block bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Team</th>
                    {FIELDS.map((f) => (
                      <th key={f.key} className="px-3 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wide">{f.short}</th>
                    ))}
                    <th className="px-3 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wide">NRR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sorted.map((s) => (
                    <tr key={s.team_id} className="hover:bg-slate-50/50 transition">
                      <td className="px-4 py-3">
                        <span className="font-bold text-slate-900">{s.team_id}</span>
                      </td>
                      {FIELDS.map((f) => (
                        <td key={f.key} className="px-2 py-2 text-center">
                          <input
                            type="number"
                            step="0.1"
                            className="w-14 text-center border border-transparent hover:border-slate-200 focus:border-orange-400 rounded-lg px-1 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200 transition"
                            value={s[f.key] as number}
                            onChange={(e) => updateField(s.team_id, f.key, parseFloat(e.target.value) || 0)}
                          />
                        </td>
                      ))}
                      <td className="px-3 py-3 text-center font-mono text-xs text-slate-600">
                        {Number(s.nrr) >= 0 ? "+" : ""}{Number(s.nrr).toFixed(3)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile: card per team */}
          <div className="lg:hidden space-y-2">
            {sorted.map((s) => (
              <div key={s.team_id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <button
                  className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition"
                  onClick={() => setEditTeam(editTeam === s.team_id ? null : s.team_id)}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 bg-slate-100 rounded-full text-xs font-bold text-slate-600 flex items-center justify-center">{s.rank ?? "—"}</span>
                    <span className="font-bold text-slate-900">{s.team_id}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="font-bold text-slate-900">{s.points} pts</span>
                    <span className={`font-mono text-xs ${Number(s.nrr) >= 0 ? "text-green-600" : "text-red-500"}`}>
                      {Number(s.nrr) >= 0 ? "+" : ""}{Number(s.nrr).toFixed(3)}
                    </span>
                    <svg className={`w-4 h-4 text-slate-400 transition-transform ${editTeam === s.team_id ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>

                {editTeam === s.team_id && (
                  <div className="px-4 pb-4 border-t border-slate-100 pt-3 grid grid-cols-2 gap-3">
                    {FIELDS.map((f) => (
                      <div key={f.key}>
                        <label className="block text-xs text-slate-500 mb-1">{f.label}</label>
                        <input
                          type="number"
                          step="0.1"
                          className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                          value={s[f.key] as number}
                          onChange={(e) => updateField(s.team_id, f.key, parseFloat(e.target.value) || 0)}
                        />
                      </div>
                    ))}
                    <div className="col-span-2">
                      <label className="block text-xs text-slate-500 mb-1">NRR (auto-calculated)</label>
                      <div className={`px-3 py-1.5 rounded-lg text-sm font-mono font-bold border border-slate-100 bg-slate-50 ${Number(s.nrr) >= 0 ? "text-green-600" : "text-red-500"}`}>
                        {Number(s.nrr) >= 0 ? "+" : ""}{Number(s.nrr).toFixed(4)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-xs text-slate-400">Changes are not saved until you click Save All.</p>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition"
            >
              {saving ? "Saving…" : "Save All Standings"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
