import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type CreateProjectInput = {
  client_id: string;
  name: string;
  description: string | null;
  budget: number | null;
  status: Database["public"]["Enums"]["project_status"];
  start_date: string | null;
  end_date: string | null;
};

export async function insertProject(input: CreateProjectInput) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("projects")
    .insert({
      client_id: input.client_id,
      name: input.name,
      description: input.description,
      budget: input.budget,
      status: input.status,
      start_date: input.start_date,
      end_date: input.end_date,
    })
    .select("id")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data, error: null };
}
