"use client";
import { useQuery } from "@tanstack/react-query";
import { H2HRecord } from "@/types";

export function useH2H(teamA: string | null, teamB: string | null) {
  return useQuery({
    queryKey: ["h2h", teamA, teamB],
    enabled: !!teamA && !!teamB,
    queryFn: async () => {
      const res = await fetch(`/api/h2h?a=${teamA}&b=${teamB}`);
      if (!res.ok) throw new Error("Failed to fetch H2H record");
      return res.json() as Promise<H2HRecord>;
    },
    staleTime: 60 * 60 * 1000, // H2H changes rarely
  });
}
