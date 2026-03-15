"use client";
import { useStandings } from "@/hooks/useStandings";

export function StaleDataBanner() {
  const { dataUpdatedAt } = useStandings();
  if (!dataUpdatedAt) return null;

  const minutesAgo = Math.floor((Date.now() - dataUpdatedAt) / 60000);
  if (minutesAgo < 90) return null;

  return (
    <div className="bg-yellow-500 text-black text-center py-2 px-4 text-sm font-medium">
      ⚠️ Standings last updated {minutesAgo} minutes ago. Data may be stale.
    </div>
  );
}
