"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-fetch";
import type { Fixture } from "@/types";

const IPL_TEAMS = ["CSK", "MI", "RCB", "KKR", "SRH", "DC", "RR", "PBKS", "GT", "LSG"];
const STATUS_OPTIONS = ["scheduled", "completed", "abandoned", "dls_affected"] as const;
type Status = (typeof STATUS_OPTIONS)[number];

const STATUS_LABELS: Record<Status, string> = {
  scheduled: "Scheduled",
  completed: "Completed",
  abandoned: "Abandoned",
  dls_affected: "DLS",
};

const STATUS_COLORS: Record<Status, string> = {
  scheduled: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  abandoned: "bg-red-100 text-red-700",
  dls_affected: "bg-yellow-100 text-yellow-700",
};

type FilterTab = "all" | Status;

interface FixtureFormData {
  fixture_id: string;
  team_a_id: string;
  team_b_id: string;
  match_date: string;
  venue: string;
  status: Status;
}

const emptyForm = (): FixtureFormData => ({
  fixture_id: "",
  team_a_id: "",
  team_b_id: "",
  match_date: "",
  venue: "",
  status: "scheduled",
});

export default function AdminFixturesPage() {
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterTab>("all");
  const [modal, setModal] = useState<{ mode: "add" | "edit"; data: FixtureFormData } | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    setLoading(true);
    const data = await adminFetch("/api/admin/fixtures").then((r) => r.json());
    if (Array.isArray(data)) setFixtures(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = filter === "all" ? fixtures : fixtures.filter((f) => f.status === filter);

  const openAdd = () => { setFormError(""); setModal({ mode: "add", data: emptyForm() }); };

  const openEdit = (f: Fixture) => {
    const dt = new Date(f.match_date);
    const pad = (n: number) => String(n).padStart(2, "0");
    const local = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
    setFormError("");
    setModal({
      mode: "edit",
      data: {
        fixture_id: f.fixture_id,
        team_a_id: f.team_a_id,
        team_b_id: f.team_b_id,
        match_date: local,
        venue: f.venue ?? "",
        status: f.status as Status,
      },
    });
  };

  const handleSave = async () => {
    if (!modal) return;
    setFormError("");
    const { data, mode } = modal;

    if (!data.fixture_id || !data.team_a_id || !data.team_b_id || !data.match_date) {
      setFormError("Fixture ID, both teams, and match date are required.");
      return;
    }
    if (data.team_a_id === data.team_b_id) {
      setFormError("Team A and Team B must be different.");
      return;
    }

    setSaving(true);
    const res =
      mode === "add"
        ? await adminFetch("/api/admin/fixtures", { method: "POST", body: JSON.stringify(data) })
        : await adminFetch(`/api/admin/fixtures/${data.fixture_id}`, {
            method: "PATCH",
            body: JSON.stringify(data),
          });
    setSaving(false);

    if (res.ok) {
      setModal(null);
      showToast(mode === "add" ? "Fixture created." : "Fixture updated.");
      load();
    } else {
      const j = await res.json();
      setFormError(j.error ?? "Failed to save.");
    }
  };

  const handleDelete = async (fixtureId: string) => {
    const res = await adminFetch(`/api/admin/fixtures/${fixtureId}`, { method: "DELETE" });
    setConfirmDelete(null);
    if (res.ok) {
      showToast("Fixture deleted.");
      setFixtures((prev) => prev.filter((f) => f.fixture_id !== fixtureId));
    } else {
      showToast("Failed to delete.", false);
    }
  };

  return (
    <div>
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${toast.ok ? "bg-green-600" : "bg-red-600"}`}>
          {toast.msg}
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Fixtures</h1>
          <p className="text-sm text-slate-500 mt-0.5">{fixtures.length} total matches</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-slate-900 hover:bg-slate-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add Fixture
        </button>
      </div>

      <div className="flex gap-2 mb-5 flex-wrap">
        {(["all", "scheduled", "completed", "abandoned", "dls_affected"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
              filter === tab
                ? "bg-slate-900 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab === "all" ? "All" : STATUS_LABELS[tab as Status]}
            {tab !== "all" && (
              <span className="ml-1.5 opacity-60">{fixtures.filter((f) => f.status === tab).length}</span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-slate-400 text-sm py-8 text-center">Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="text-slate-400 text-sm py-8 text-center">No fixtures found.</div>
      ) : (
        <div className="space-y-2">
          {filtered.map((f) => (
            <div key={f.fixture_id} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs text-slate-400">{f.fixture_id}</span>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[f.status as Status] ?? "bg-slate-100 text-slate-600"}`}>
                    {STATUS_LABELS[f.status as Status] ?? f.status}
                  </span>
                  {f.result_entered && (
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">Result ✓</span>
                  )}
                </div>
                <p className="font-bold text-slate-900 mt-1">
                  {f.team_a_id} vs {f.team_b_id}
                  {f.winning_team_id && <span className="text-green-600 font-normal text-sm ml-2">· {f.winning_team_id} won</span>}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {new Date(f.match_date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                  {f.venue && ` · ${f.venue}`}
                </p>
              </div>

              {confirmDelete === f.fixture_id ? (
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-red-600 font-medium whitespace-nowrap">Delete?</span>
                  <button onClick={() => handleDelete(f.fixture_id)} className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold transition">Confirm</button>
                  <button onClick={() => setConfirmDelete(null)} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition">Cancel</button>
                </div>
              ) : (
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => openEdit(f)} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition">Edit</button>
                  <button onClick={() => setConfirmDelete(f.fixture_id)} className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-semibold transition">Delete</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <h2 className="font-bold text-slate-900">{modal.mode === "add" ? "Add Fixture" : "Edit Fixture"}</h2>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Fixture ID</label>
                <input
                  type="text"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 disabled:bg-slate-50 disabled:text-slate-400"
                  placeholder="e.g. IPL2026-M45"
                  value={modal.data.fixture_id}
                  disabled={modal.mode === "edit"}
                  onChange={(e) => setModal((m) => m && { ...m, data: { ...m.data, fixture_id: e.target.value } })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Team A</label>
                  <select className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={modal.data.team_a_id} onChange={(e) => setModal((m) => m && { ...m, data: { ...m.data, team_a_id: e.target.value } })}>
                    <option value="">Select…</option>
                    {IPL_TEAMS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Team B</label>
                  <select className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={modal.data.team_b_id} onChange={(e) => setModal((m) => m && { ...m, data: { ...m.data, team_b_id: e.target.value } })}>
                    <option value="">Select…</option>
                    {IPL_TEAMS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Match Date &amp; Time</label>
                <input type="datetime-local" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={modal.data.match_date} onChange={(e) => setModal((m) => m && { ...m, data: { ...m.data, match_date: e.target.value } })} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Venue <span className="normal-case font-normal text-slate-400">(optional)</span></label>
                <input type="text" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" placeholder="e.g. Eden Gardens, Kolkata" value={modal.data.venue} onChange={(e) => setModal((m) => m && { ...m, data: { ...m.data, venue: e.target.value } })} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Status</label>
                <select className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={modal.data.status} onChange={(e) => setModal((m) => m && { ...m, data: { ...m.data, status: e.target.value as Status } })}>
                  {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                </select>
              </div>
              {formError && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{formError}</p>}
            </div>

            <div className="flex gap-3 px-5 pb-5">
              <button onClick={() => setModal(null)} className="flex-1 py-2.5 border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50 transition">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-700 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition">
                {saving ? "Saving…" : modal.mode === "add" ? "Create" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
