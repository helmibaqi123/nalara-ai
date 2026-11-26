import { getEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { supabasePublicConfig } from "@/lib/supabase/config";

export type DatabaseStatus = "ok" | "error" | "not_configured";

export async function checkDatabase(): Promise<DatabaseStatus> {
  if (!supabasePublicConfig() || !getEnv().SUPABASE_SECRET_KEY) return "not_configured";

  try {
    const { error } = await createAdminClient().from("profiles").select("id", { head: true }).limit(1);
    return error ? "error" : "ok";
  } catch {
    return "error";
  }
}
