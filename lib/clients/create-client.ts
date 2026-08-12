import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type CreateClientInput = {
  name: string;
  email: string | null;
  website: string | null;
  status: Database["public"]["Enums"]["client_status"];
  notes: string | null;
};

export async function insertClient(input: CreateClientInput) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("clients")
    .insert({
      name: input.name,
      email: input.email,
      website: input.website,
      status: input.status,
      notes: input.notes,
    })
    .select("id")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data, error: null };
}
