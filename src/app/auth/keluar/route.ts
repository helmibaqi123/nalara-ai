import { NextResponse } from "next/server";

import { handleRoute } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http";
import { log } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";
import { buildFlashCookieOptions, FLASH_TOAST_COOKIE } from "@/lib/toast-flash";

export const POST = handleRoute("POST /auth/keluar", async (request) => {
  assertSameOrigin(request);

  let afterDelete = false;
  try {
    const formData = await request.clone().formData();
    afterDelete = formData.get("reason") === "account_deleted";
  } catch {
    afterDelete = false;
  }

  const supabase = await createClient();

  if (afterDelete) {
    await supabase.auth.signOut().catch(() => null);
    const response = NextResponse.redirect(new URL("/", request.url), 303);
    response.cookies.set(FLASH_TOAST_COOKIE, "account_deleted", buildFlashCookieOptions(request));
    return response;
  }

  try {
    const { error } = await supabase.auth.signOut();
    if (!error) {
      const response = NextResponse.redirect(new URL("/", request.url), 303);
      response.cookies.set(FLASH_TOAST_COOKIE, "logout_success", buildFlashCookieOptions(request));
      return response;
    }
    log("warn", "gagal keluar", { route: "POST /auth/keluar", error_name: error.name });
  } catch (error) {
    log("error", "gagal keluar", {
      route: "POST /auth/keluar",
      error_name: error instanceof Error ? error.name : typeof error,
    });
  }

  const response = NextResponse.redirect(new URL("/akun", request.url), 303);
  response.cookies.set(FLASH_TOAST_COOKIE, "logout_error", buildFlashCookieOptions(request));
  return response;
});
