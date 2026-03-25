"use client";
import { useQuery } from "@tanstack/react-query";
import { StandingWithTeam } from "@/types";

export function useStandings() {
  return useQuery({
    queryKey: ["standings"],
    queryFn: async () => {
      const res = await fetch("/api/standings");
      if (!res.ok) throw new Error("Failed to fetch standings");
      return res.json() as Promise<StandingWithTeam[]>;
    },
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
  });
}
