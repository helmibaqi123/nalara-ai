import { AppError } from "@/lib/errors";

export type SupabasePublicConfig = { url: string; publishableKey: string };

// Ditulis literal (process.env.NEXT_PUBLIC_...) agar Next.js menyisipkannya ke kode browser saat build.
export function supabasePublicConfig(): SupabasePublicConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && publishableKey ? { url, publishableKey } : null;
}

export function requireSupabasePublicConfig(): SupabasePublicConfig {
  const config = supabasePublicConfig();
  if (!config) throw new AppError("INTERNAL", "Layanan masuk belum dikonfigurasi.");
  return config;
}
