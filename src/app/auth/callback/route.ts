import { NextResponse } from "next/server";

import { log } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";

// Google mengembalikan pengguna ke sini. Tujuan pengalihan tetap, tidak diambil dari URL.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(`${origin}/latihan`);
      log("warn", "gagal menukar kode masuk", { route: "GET /auth/callback", error_name: error.name });
    } catch (error) {
      log("error", "gagal menukar kode masuk", {
        route: "GET /auth/callback",
        error_name: error instanceof Error ? error.name : typeof error,
      });
    }
  }

  return NextResponse.redirect(`${origin}/masuk?gagal=1`);
}
