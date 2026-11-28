import { NextResponse } from "next/server";

import { log } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";
import { buildFlashCookieOptions, FLASH_TOAST_COOKIE } from "@/lib/toast-flash";

// Google mengembalikan pengguna ke sini. Tujuan pengalihan tetap, tidak diambil dari URL.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        const response = NextResponse.redirect(`${origin}/latihan`);
        response.cookies.set(FLASH_TOAST_COOKIE, "login_success", buildFlashCookieOptions(request));
        return response;
      }
      log("warn", "gagal menukar kode masuk", { route: "GET /auth/callback", error_name: error.name });
    } catch (error) {
      log("error", "gagal menukar kode masuk", {
        route: "GET /auth/callback",
        error_name: error instanceof Error ? error.name : typeof error,
      });
    }
  }

  const flashKey = searchParams.get("error") === "access_denied" ? "login_cancelled" : "login_error";
  const response = NextResponse.redirect(`${origin}/masuk?gagal=1`);
  response.cookies.set(FLASH_TOAST_COOKIE, flashKey, buildFlashCookieOptions(request));
  return response;
}
