"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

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

  const load = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("inflection_point_cache")
      .select("*")
      .order("computed_at", { ascending: false })
      .limit(50);
    if (data) setEntries(data);
  };

  useEffect(() => { load(); }, []);

  const invalidate = async (cacheId: string) => {
    const supabase = createClient();
    await supabase.from("inflection_point_cache").delete().eq("cache_id", cacheId);
    await load();
  };

  const invalidateAll = async () => {
    const supabase = createClient();
    await supabase.from("inflection_point_cache").delete().neq("cache_id", "00000000-0000-0000-0000-000000000000");
    await load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold">Inflection Point Cache</h1>
        <button
          onClick={invalidateAll}
          className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
        >
          Invalidate All
        </button>
      </div>
      <div className="space-y-2">
        {entries.map((e) => (
          <div key={e.cache_id} className="flex items-center gap-4 bg-white border rounded-lg p-3 text-sm">
            <span className="font-semibold">{e.fixture_id}</span>
            <span className="text-gray-500">{e.winning_team_id} — {e.margin_mode}</span>
            <span className="font-mono text-xs text-gray-400">{e.standings_hash.slice(0, 8)}...</span>
            <span className="text-gray-400">Hits: {e.hit_count}</span>
            <span className="text-gray-400 text-xs">
              {new Date(e.computed_at).toLocaleString("en-IN")}
            </span>
            <button
              onClick={() => invalidate(e.cache_id)}
              className="ml-auto text-red-500 hover:text-red-700 text-xs"
            >
              Invalidate
            </button>
          </div>
        ))}
        {entries.length === 0 && (
          <p className="text-gray-400 text-sm">No cache entries.</p>
        )}
      </div>
    </div>
  );
}
