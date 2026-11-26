import { NextResponse } from "next/server";

import { handleRoute } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http";
import { createClient } from "@/lib/supabase/server";

export const POST = handleRoute("POST /auth/keluar", async (request) => {
  assertSameOrigin(request);
  const supabase = await createClient();
  await supabase.auth.signOut();

  return NextResponse.redirect(new URL("/", request.url), 303);
});
