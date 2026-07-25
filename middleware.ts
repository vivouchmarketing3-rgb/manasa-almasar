import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { authGuard } from "@/middleware/auth-guard";

export async function middleware(request: NextRequest) {
  // 1. Refresh the Supabase session cookie (Phase 2)
  const refreshedResponse = await updateSession(request);

  // 2. Redirect signed-out users away from protected routes (Phase 3)
  const guardRedirect = await authGuard(request);
  if (guardRedirect) return guardRedirect;

  return refreshedResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
