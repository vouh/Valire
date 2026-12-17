import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isAuthPage =
    path === "/login" ||
    path === "/signup" ||
    path === "/forgot-password" ||
    path === "/admin/login" ||
    path === "/admin/forgot-password";
  const isAdminPublic =
    path === "/admin/login" || path === "/admin/forgot-password" || path === "/admin/setup";
  const isProtected =
    path.startsWith("/account") || (path.startsWith("/admin") && !isAdminPublic);

  if (path === "/signup") {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/login";
    redirectUrl.search = "";
    return NextResponse.redirect(redirectUrl);
  }

  if (isProtected && !user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = path.startsWith("/admin") ? "/admin/login" : "/login";
    redirectUrl.searchParams.set("next", path);
    return NextResponse.redirect(redirectUrl);
  }

  let profile:
    | {
        role: string | null;
        must_change_password: boolean | null;
      }
    | null
    | undefined;

  async function getProfile() {
    if (!user) return null;
    if (profile !== undefined) return profile;
    const { data } = await supabase
      .from("profiles")
      .select("role, must_change_password")
      .eq("id", user.id)
      .maybeSingle();
    profile = data
      ? { role: data.role, must_change_password: Boolean(data.must_change_password) }
      : null;
    return profile;
  }

  if (user && path !== "/auth/reset-password" && path !== "/auth/callback" && path !== "/auth/signout") {
    const p = await getProfile();
    if (p?.must_change_password) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/auth/reset-password";
      redirectUrl.search = "?firstLogin=1";
      return NextResponse.redirect(redirectUrl);
    }
  }

  if (isAuthPage && user) {
    const p = await getProfile();
    if (p?.must_change_password) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/auth/reset-password";
      redirectUrl.search = "?firstLogin=1";
      return NextResponse.redirect(redirectUrl);
    }

    const next = request.nextUrl.searchParams.get("next");
    const isStaff = p?.role === "admin" || p?.role === "super_admin";

    // Never bounce non-admins from /admin/login back to /admin (that loops forever).
    if (path === "/admin/login") {
      if (!isStaff) {
        return supabaseResponse;
      }
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = next && next.startsWith("/admin") ? next : "/admin";
      redirectUrl.search = "";
      return NextResponse.redirect(redirectUrl);
    }

    // Public /login: send staff to admin, everyone else to account/next.
    const redirectUrl = request.nextUrl.clone();
    if (isStaff) {
      redirectUrl.pathname = "/admin";
    } else {
      redirectUrl.pathname = next && next.startsWith("/") && !next.startsWith("/admin") ? next : "/account";
    }
    redirectUrl.search = "";
    return NextResponse.redirect(redirectUrl);
  }

  return supabaseResponse;
}
