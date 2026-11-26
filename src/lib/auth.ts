import { AppError } from "@/lib/errors";
import { supabasePublicConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export type AuthUser = { id: string; email: string };

// getUser() memverifikasi token ke server Supabase. Jangan diganti getSession().
export async function getOptionalUser(): Promise<AuthUser | null> {
  if (!supabasePublicConfig()) return null;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;

  return { id: data.user.id, email: data.user.email ?? "" };
}

export async function requireUser(): Promise<AuthUser> {
  const user = await getOptionalUser();
  if (!user) throw new AppError("UNAUTHENTICATED", "Silakan masuk terlebih dahulu.");
  return user;
}
