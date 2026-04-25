"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-fetch";
import type { Fixture, MatchResult } from "@/types";

const IPL_TEAMS = ["CSK", "MI", "RCB", "KKR", "SRH", "DC", "RR", "PBKS", "GT", "LSG"];

interface ResultForm {
  fixture_id: string;
  winning_team_id: string;
  losing_team_id: string;
  win_type: "runs" | "wickets" | "tie" | "super_over" | "no_result";
  win_margin: number;
  team_a_runs: number;
  team_a_overs: number;
  team_a_allout: boolean;
  team_b_runs: number;
  team_b_overs: number;
  team_b_allout: boolean;
  match_quota: number | null;
}

function defaultForm(fixture?: Fixture): ResultForm {
  return {
    fixture_id: fixture?.fixture_id ?? "",
    winning_team_id: "",
    losing_team_id: "",
    win_type: "runs",
    win_margin: 0,
    team_a_runs: 0,
    team_a_overs: 20,
    team_a_allout: false,
    team_b_runs: 0,
    team_b_overs: 20,
    team_b_allout: false,
    match_quota: null,
  };
}

function formFromResult(fixture: Fixture, result: MatchResult): ResultForm {
  return {
    fixture_id: fixture.fixture_id,
    winning_team_id: result.winning_team_id ?? "",
    losing_team_id: result.losing_team_id ?? "",
    win_type: result.win_type,
    win_margin: result.win_margin ?? 0,
    team_a_runs: result.team_a_runs ?? 0,
    team_a_overs: result.team_a_overs ?? 20,
    team_a_allout: result.team_a_allout,
    team_b_runs: result.team_b_runs ?? 0,
    team_b_overs: result.team_b_overs ?? 20,
    team_b_allout: result.team_b_allout,
    match_quota: result.match_quota,
  };
}

export default function AdminResultsPage() {
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [resultMap, setResultMap] = useState<Record<string, MatchResult>>({});
  const [selected, setSelected] = useState<Fixture | null>(null);
  const [editResultId, setEditResultId] = useState<string | null>(null);
  const [form, setForm] = useState<ResultForm>(defaultForm());
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  };

  const refreshData = () => {
    adminFetch("/api/admin/fixtures")
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setFixtures(data); });
    adminFetch("/api/admin/results")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const map: Record<string, MatchResult> = {};
          data.forEach((r: MatchResult) => { map[r.fixture_id] = r; });
          setResultMap(map);
        }
      });
  };

  useEffect(() => { refreshData(); }, []);

  const pending = fixtures.filter((f) => f.status === "scheduled" && !f.result_entered);
  const completed = fixtures
    .filter((f) => f.status === "completed" || f.status === "abandoned")
    .sort((a, b) => new Date(b.match_date).getTime() - new Date(a.match_date).getTime());

  const selectFixture = (f: Fixture) => {
    setSelected(f);
    setEditResultId(null);
    setForm(defaultForm(f));
  };

  const editFixture = (f: Fixture) => {
    const result = resultMap[f.fixture_id];
    if (!result) return;
    setSelected(f);
    setEditResultId(result.result_id);
    setForm(formFromResult(f, result));
  };

  const cancelEdit = () => {
    setSelected(null);
    setEditResultId(null);
    setForm(defaultForm());
  };

  const set = <K extends keyof ResultForm>(k: K, v: ResultForm[K]) =>
    setForm((prev) => {
      const next = { ...prev, [k]: v };
      if (k === "winning_team_id" && selected) {
        const teams = [selected.team_a_id, selected.team_b_id];
        next.losing_team_id = teams.find((t) => t !== v) ?? "";
      }
      return next;
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);

    const res = editResultId
      ? await adminFetch(`/api/admin/results/${editResultId}`, {
          method: "PATCH",
          body: JSON.stringify(form),
        })
      : await adminFetch("/api/admin/results", {
          method: "POST",
          body: JSON.stringify(form),
        });

    setSaving(false);

    if (res.ok) {
      showToast(editResultId ? "Result updated!" : "Result saved!");
      cancelEdit();
      refreshData();
    } else {
      const data = await res.json();
      showToast(data.error ?? "Failed to save result.", false);
    }
  };

  const handleDelete = async () => {
    if (!editResultId || !selected) return;
    if (!confirm(`Delete result for ${selected.team_a_id} vs ${selected.team_b_id}? Fixture will revert to scheduled and standings will be recomputed.`)) return;

    setDeleting(true);
    const res = await adminFetch(`/api/admin/results/${editResultId}`, {
      method: "DELETE",
    });
    setDeleting(false);

    if (res.ok) {
      showToast("Result deleted. Standings recomputed.");
      cancelEdit();
      refreshData();
    } else {
      const data = await res.json();
      showToast(data.error ?? "Failed to delete result.", false);
    }
  };

  return (
    <div>
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${toast.ok ? "bg-green-600" : "bg-red-600"}`}>
          {toast.msg}
        </div>
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Match Results</h1>
        <p className="text-sm text-slate-500 mt-0.5">Enter new results or edit existing ones</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: fixture selection */}
        <div>
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
            Pending Fixtures ({pending.length})
          </h2>
          {pending.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-5 text-sm text-slate-400 text-center">
              All fixtures have results entered.
            </div>
          ) : (
            <div className="space-y-2">
              {pending.map((f) => (
                <button
                  key={f.fixture_id}
                  onClick={() => selectFixture(f)}
                  className={`w-full text-left bg-white border rounded-xl p-4 transition ${
                    selected?.fixture_id === f.fixture_id && !editResultId
                      ? "border-orange-400 ring-2 ring-orange-200"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-slate-900">{f.team_a_id} vs {f.team_b_id}</p>
                    <span className="font-mono text-xs text-slate-400">{f.fixture_id}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {new Date(f.match_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    {f.venue && ` · ${f.venue}`}
                  </p>
                </button>
              ))}
            </div>
          )}

          {completed.length > 0 && (
            <div className="mt-6">
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
                Completed ({completed.length})
              </h2>
              <div className="space-y-2">
                {completed.map((f) => (
                  <div
                    key={f.fixture_id}
                    className={`bg-white border rounded-xl p-3 flex items-center justify-between transition ${
                      selected?.fixture_id === f.fixture_id && editResultId
                        ? "border-orange-400 ring-2 ring-orange-200"
                        : "border-slate-200"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{f.team_a_id} vs {f.team_b_id}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {new Date(f.match_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        {f.winning_team_id && <span className="ml-1 text-green-600 font-medium">· {f.winning_team_id} won</span>}
                        {f.status === "abandoned" && !f.winning_team_id && <span className="ml-1 text-amber-600 font-medium">· No result</span>}
                      </p>
                    </div>
                    <button
                      onClick={() => editFixture(f)}
                      className="ml-3 text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition font-medium"
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: result form */}
        <div>
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
            {editResultId ? "Edit Result" : "Enter Result"}
          </h2>

          {!selected ? (
            <div className="bg-white border-2 border-dashed border-slate-200 rounded-xl p-8 text-center text-slate-400">
              <svg className="w-8 h-8 mx-auto mb-2 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" />
              </svg>
              <p className="text-sm">Select a fixture on the left</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
              {/* Selected fixture header */}
              <div className="bg-slate-50 rounded-lg px-4 py-3">
                <p className="font-bold text-slate-900">{selected.team_a_id} vs {selected.team_b_id}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {new Date(selected.match_date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                  {selected.venue && ` · ${selected.venue}`}
                </p>
              </div>

              {/* Win type */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Result Type</label>
                <select
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  value={form.win_type}
                  onChange={(e) => set("win_type", e.target.value as ResultForm["win_type"])}
                >
                  <option value="runs">Won by Runs</option>
                  <option value="wickets">Won by Wickets</option>
                  <option value="tie">Tie (Super Over not played)</option>
                  <option value="super_over">Super Over</option>
                  <option value="no_result">No Result / Abandoned</option>
                </select>
              </div>

              {form.win_type === "no_result" && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-800">
                  Both teams receive 1 point. NRR is not affected. No score entry required.
                </div>
              )}

              {form.win_type !== "no_result" && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                        {form.win_type === "tie" ? "Team A (first innings)" : "Winner"}
                      </label>
                      <select
                        className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                        value={form.winning_team_id}
                        onChange={(e) => set("winning_team_id", e.target.value)}
                        required
                      >
                        <option value="">Select…</option>
                        {IPL_TEAMS.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                        {form.win_type === "tie" ? "Team B (second innings)" : "Loser"}
                      </label>
                      <select
                        className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                        value={form.losing_team_id}
                        onChange={(e) => set("losing_team_id", e.target.value)}
                        required
                      >
                        <option value="">Select…</option>
                        {IPL_TEAMS.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>

                  {form.win_type !== "tie" && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Win Margin</label>
                      <input
                        type="number"
                        min={0}
                        className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                        value={form.win_margin}
                        onChange={(e) => set("win_margin", parseInt(e.target.value) || 0)}
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                      Match Quota (overs/side)
                      <span className="ml-1 font-normal text-slate-400 normal-case">— leave blank for standard 20-over match</span>
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      placeholder="20"
                      className="w-28 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                      value={form.match_quota ?? ""}
                      onChange={(e) => set("match_quota", e.target.value ? parseInt(e.target.value) : null)}
                    />
                    {form.match_quota !== null && form.match_quota < 20 && (
                      <p className="text-xs text-amber-700 mt-1">Rain-reduced: all-out teams will use {form.match_quota} overs as NRR denominator.</p>
                    )}
                  </div>

                  <div className="border border-slate-100 rounded-xl p-4">
                    <p className="text-xs font-bold text-slate-700 mb-3 uppercase tracking-wide">{selected.team_a_id} Innings</p>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs text-slate-500 mb-1">Runs</label>
                        <input type="number" min={0} className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                          value={form.team_a_runs} onChange={(e) => set("team_a_runs", parseInt(e.target.value) || 0)} />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-500 mb-1">Overs</label>
                        <input type="number" min={0} step="0.1" className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                          value={form.team_a_overs} onChange={(e) => set("team_a_overs", parseFloat(e.target.value) || 0)} />
                      </div>
                      <div className="flex items-end pb-1">
                        <label className="flex items-center gap-1.5 text-sm text-slate-600 cursor-pointer select-none">
                          <input type="checkbox" className="w-4 h-4 accent-orange-500" checked={form.team_a_allout} onChange={(e) => set("team_a_allout", e.target.checked)} />
                          All out
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="border border-slate-100 rounded-xl p-4">
                    <p className="text-xs font-bold text-slate-700 mb-3 uppercase tracking-wide">{selected.team_b_id} Innings</p>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs text-slate-500 mb-1">Runs</label>
                        <input type="number" min={0} className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                          value={form.team_b_runs} onChange={(e) => set("team_b_runs", parseInt(e.target.value) || 0)} />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-500 mb-1">Overs</label>
                        <input type="number" min={0} step="0.1" className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                          value={form.team_b_overs} onChange={(e) => set("team_b_overs", parseFloat(e.target.value) || 0)} />
                      </div>
                      <div className="flex items-end pb-1">
                        <label className="flex items-center gap-1.5 text-sm text-slate-600 cursor-pointer select-none">
                          <input type="checkbox" className="w-4 h-4 accent-orange-500" checked={form.team_b_allout} onChange={(e) => set("team_b_allout", e.target.checked)} />
                          All out
                        </label>
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="flex gap-3">
                <button type="button" onClick={cancelEdit} className="flex-1 py-2.5 border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50 transition">
                  Cancel
                </button>
                {editResultId && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="px-4 py-2.5 border border-red-200 text-red-600 rounded-xl text-sm font-semibold hover:bg-red-50 disabled:opacity-50 transition"
                  >
                    {deleting ? "Deleting…" : "Delete"}
                  </button>
                )}
                <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition">
                  {saving ? "Saving…" : editResultId ? "Update Result" : "Save Result"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
