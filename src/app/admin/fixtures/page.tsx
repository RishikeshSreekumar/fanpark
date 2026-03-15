"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Fixture } from "@/types";

const STATUS_OPTIONS = ["scheduled", "completed", "abandoned", "dls_affected"] as const;

export default function AdminFixturesPage() {
  const [fixtures, setFixtures] = useState<Fixture[]>([]);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("fixtures")
        .select("*")
        .order("match_date");
      if (data) setFixtures(data);
    };
    load();
  }, []);

  const updateStatus = async (fixtureId: string, status: Fixture["status"]) => {
    const supabase = createClient();
    await supabase.from("fixtures").update({ status }).eq("fixture_id", fixtureId);
    setFixtures((prev) =>
      prev.map((f) => (f.fixture_id === fixtureId ? { ...f, status } : f))
    );
  };

  return (
    <div>
      <h1 className="text-xl font-bold mb-6">Fixtures</h1>
      <div className="space-y-2">
        {fixtures.map((f) => (
          <div key={f.fixture_id} className="flex items-center gap-4 bg-white border rounded-lg p-3">
            <span className="font-mono text-sm text-gray-500">{f.fixture_id}</span>
            <span className="font-semibold">{f.team_a_id} vs {f.team_b_id}</span>
            <span className="text-sm text-gray-500">
              {new Date(f.match_date).toLocaleDateString("en-IN")}
            </span>
            <select
              className="ml-auto border rounded px-2 py-1 text-sm"
              value={f.status}
              onChange={(e) => updateStatus(f.fixture_id, e.target.value as Fixture["status"])}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
