"use client";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { Fixture } from "@/types";

export function useFixtures() {
  return useQuery({
    queryKey: ["fixtures"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("fixtures")
        .select("*")
        .order("match_date", { ascending: true });
      if (error) throw error;
      return data as Fixture[];
    },
    staleTime: 10 * 60 * 1000,
  });
}
