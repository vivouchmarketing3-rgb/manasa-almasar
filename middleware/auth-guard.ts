import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { isPublicRoute } from "./route-config";

type CookieToSet = { name: string; value: string; options: CookieOptions };

/** Redirects signed-out users away from protected routes. Runs alongside the
 * Phase-2 session-refresh helper inside the root middleware.ts. */
export async function authGuard(request: NextRequest): Promise<NextResponse | null> {
  const { pathname } = request.nextUrl;
  if (isPublicRoute(pathname)) return null;

  const response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet: CookieToSet[]) =>
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          ),
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return null;
}
