import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/types/database";

export type ClientRow = Pick<
  Tables<"clients">,
  "id" | "name" | "email" | "status" | "website" | "notes" | "created_at"
>;

export async function getClientById(
  id: string,
): Promise<ClientRow | null> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("clients")
    .select("id, name, email, status, website, notes, created_at")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw new Error(`Failed to fetch client: ${error.message}`);
  }

  return data;
}
