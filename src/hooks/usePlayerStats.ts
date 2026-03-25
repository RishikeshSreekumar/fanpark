"use client";
import { useQuery } from "@tanstack/react-query";
import { TeamPerformers } from "@/types";

export function usePlayerStats(teamId: string | null) {
  return useQuery({
    queryKey: ["player-stats", teamId],
    enabled: !!teamId,
    queryFn: async () => {
      const res = await fetch(`/api/player-stats?team=${teamId}`);
      if (!res.ok) throw new Error("Failed to fetch player stats");
      return res.json() as Promise<TeamPerformers>;
    },
    staleTime: 10 * 60 * 1000,
  });
}
