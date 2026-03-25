"use client";
import { useQuery } from "@tanstack/react-query";
import { Fixture } from "@/types";

export function useFixtures() {
  return useQuery({
    queryKey: ["fixtures"],
    queryFn: async () => {
      const res = await fetch("/api/fixtures");
      if (!res.ok) throw new Error("Failed to fetch fixtures");
      return res.json() as Promise<Fixture[]>;
    },
    staleTime: 10 * 60 * 1000,
  });
}
