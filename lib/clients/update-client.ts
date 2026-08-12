import { createClient } from "@/lib/supabase/server";
import type { CreateClientInput } from "@/lib/clients/create-client";

export async function updateClient(id: string, input: CreateClientInput) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("clients")
    .update({
      name: input.name,
      email: input.email,
      website: input.website,
      status: input.status,
      notes: input.notes,
    })
    .eq("id", id)
    .select("id")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data, error: null };
}
