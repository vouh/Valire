import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  await supabase.auth.signOut();

  const { origin } = new URL(request.url);
  const referer = request.headers.get("referer") || "";
  const toAdmin = referer.includes("/admin");
  return NextResponse.redirect(`${origin}${toAdmin ? "/admin/login" : "/login"}`, {
    status: 303,
  });
}
