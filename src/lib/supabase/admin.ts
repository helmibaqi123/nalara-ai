import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { requireSupabasePublicConfig } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/types";

// Secret key MELEWATI RLS. Setiap query lewat klien ini wajib memfilter user_id.
export function createAdminClient() {
  const { url } = requireSupabasePublicConfig();
  const secretKey = getEnv().SUPABASE_SECRET_KEY;
  if (!secretKey) throw new AppError("INTERNAL", "Layanan data belum dikonfigurasi.");

  return createClient<Database>(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export type AdminClient = ReturnType<typeof createAdminClient>;
