import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/types/database";

export type ProjectRow = Tables<"projects">;

export async function getProjectsByClientId(
  clientId: string,
): Promise<ProjectRow[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("client_id", clientId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch projects: ${error.message}`);
  }

  return data ?? [];
}
