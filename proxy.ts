import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, validToken } from "@/lib/auth";

export function proxy(req: NextRequest) {
  if (validToken(req.cookies.get(COOKIE)?.value)) return NextResponse.next();
  if (req.nextUrl.pathname.startsWith("/api/")) return new NextResponse("Não autorizado", { status: 401 });
  return NextResponse.redirect(new URL("/login", req.url));
}

export const config = {
  // Público: login, cron (tem segredo próprio), PWA (manifest, sw, ícones) e assets.
  matcher: ["/((?!login|api/cron|manifest.webmanifest|sw.js|icons|favicon.ico|_next).*)"],
};
