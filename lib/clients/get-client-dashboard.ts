import { createClient } from "@/lib/supabase/server";
import type { ClientDashboardRow } from "@/types/database";

export async function getClientDashboard(): Promise<ClientDashboardRow[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("client_dashboard")
    .select("*");

  if (error) {
    throw new Error(`Failed to fetch client dashboard: ${error.message}`);
  }

  return data ?? [];
}
