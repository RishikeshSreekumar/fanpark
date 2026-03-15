"use client";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { StandingWithTeam } from "@/types";

export function useStandings() {
  return useQuery({
    queryKey: ["standings"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("standings")
        .select(`*, team:teams(*)`)
        .order("rank", { ascending: true });
      if (error) throw error;
      return data as StandingWithTeam[];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 5 * 60 * 1000,
  });
}
