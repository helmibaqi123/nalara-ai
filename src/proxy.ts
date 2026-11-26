import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { isPublicPath } from "@/lib/routes";
import { supabasePublicConfig } from "@/lib/supabase/config";

// Menyegarkan sesi Supabase dan mengalihkan pengunjung yang belum masuk.
// Ini pemeriksaan awal saja; halaman dan API tetap memverifikasi pengguna sendiri.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  let userId: string | undefined;

  const config = supabasePublicConfig();
  if (config) {
    const supabase = createServerClient(config.url, config.publishableKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
          for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
        },
      },
    });

    // Jangan menaruh kode di antara createServerClient dan getClaims.
    const { data } = await supabase.auth.getClaims();
    userId = data?.claims.sub;
  }

  // Tanpa konfigurasi, halaman terlindungi tetap tertutup (fail closed).
  if (!userId && !isPublicPath(request.nextUrl.pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/masuk";
    url.search = "";
    const redirect = NextResponse.redirect(url);
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    return redirect;
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mjs)$).*)"],
};
