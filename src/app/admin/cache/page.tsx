"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-fetch";

interface CacheEntry {
  cache_id: string;
  fixture_id: string;
  standings_hash: string;
  winning_team_id: string;
  margin_mode: string;
  computed_at: string;
  hit_count: number;
}

export default function AdminCachePage() {
  const [entries, setEntries] = useState<CacheEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmAll, setConfirmAll] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    setLoading(true);
    const data = await adminFetch("/api/admin/cache").then((r) => r.json());
    if (Array.isArray(data)) setEntries(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const deleteOne = async (id: string) => {
    const res = await adminFetch(`/api/admin/cache/${id}`, { method: "DELETE" });
    if (res.ok) {
      setEntries((prev) => prev.filter((e) => e.cache_id !== id));
      showToast("Entry removed.");
    } else {
      showToast("Failed to remove.", false);
    }
  };

  const deleteAll = async () => {
    const res = await adminFetch("/api/admin/cache", { method: "DELETE" });
    setConfirmAll(false);
    if (res.ok) {
      setEntries([]);
      showToast("Cache cleared.");
    } else {
      showToast("Failed to clear cache.", false);
    }
  };

  const totalHits = entries.reduce((sum, e) => sum + e.hit_count, 0);

  return (
    <div>
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${toast.ok ? "bg-green-600" : "bg-red-600"}`}>
          {toast.msg}
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cache</h1>
          <p className="text-sm text-slate-500 mt-0.5">Inflection point scenario cache</p>
        </div>
        {entries.length > 0 && (
          confirmAll ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-red-600 font-medium">Clear all?</span>
              <button onClick={deleteAll} className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold transition">Confirm</button>
              <button onClick={() => setConfirmAll(false)} className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-200 transition">Cancel</button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmAll(true)}
              className="flex items-center gap-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-sm font-semibold px-4 py-2.5 rounded-xl transition"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Invalidate All
            </button>
          )
        )}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-2xl font-bold text-slate-900">{entries.length}</p>
          <p className="text-xs text-slate-500 mt-0.5">Cached entries</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-2xl font-bold text-slate-900">{totalHits}</p>
          <p className="text-xs text-slate-500 mt-0.5">Total cache hits</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 col-span-2 lg:col-span-1">
          <p className="text-2xl font-bold text-slate-900">
            {entries.length > 0 ? (totalHits / entries.length).toFixed(1) : "—"}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Avg hits/entry</p>
        </div>
      </div>

      {loading ? (
        <div className="text-slate-400 text-sm py-8 text-center">Loading…</div>
      ) : entries.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400 text-sm">
          No cache entries.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="divide-y divide-slate-100">
            {entries.map((e) => (
              <div key={e.cache_id} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-4 py-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-slate-900">{e.fixture_id}</span>
                    <span className="text-xs text-slate-500">{e.winning_team_id} — {e.margin_mode}</span>
                    <span className="font-mono text-xs text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded">
                      {e.standings_hash.slice(0, 8)}…
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-slate-400">
                    <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">{e.hit_count} hits</span>
                    <span>{new Date(e.computed_at).toLocaleString("en-IN")}</span>
                  </div>
                </div>
                <button
                  onClick={() => deleteOne(e.cache_id)}
                  className="text-red-500 hover:text-red-700 text-xs font-medium px-2 py-1 rounded-lg hover:bg-red-50 transition shrink-0"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
