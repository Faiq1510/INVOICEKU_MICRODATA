import { NextResponse, type NextRequest } from "next/server";
import { verifySession } from "@/lib/auth";

const PUBLIC_PAGES = new Set(["/login", "/register"]);
const PUBLIC_PAGE_PREFIXES = ["/i/"];
const PUBLIC_API_PATHS = new Set([
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/logout",
  "/api/upload/proof-url",
  "/api/cron/overdue",
]);
const PUBLIC_API_PREFIXES = ["/api/public/"];
const PUBLIC_ASSETS = new Set(["/icon.svg", "/manifest.json", "/sw.js", "/favicon.ico"]);

function isPublicPath(pathname: string) {
  return (
    PUBLIC_PAGES.has(pathname) ||
    PUBLIC_PAGE_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    PUBLIC_API_PATHS.has(pathname) ||
    PUBLIC_API_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    PUBLIC_ASSETS.has(pathname)
  );
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname.replace(/\/+$/, "") || "/";

  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  const isApi = pathname.startsWith("/api/");
  const reject = () =>
    isApi
      ? NextResponse.json({ error: "Unauthorized" }, { status: 401 })
      : NextResponse.redirect(new URL("/login", request.url));

  const token = request.cookies.get("ik_session")?.value;
  if (!token) return reject();

  const session = await verifySession(token);
  if (!session) {
    const response = reject();
    response.cookies.set("ik_session", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 0,
      path: "/",
    });
    return response;
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-user-id", session.userId);
  requestHeaders.set("x-tenant-id", session.tenantId);
  requestHeaders.set("x-user-name", session.name);
  requestHeaders.set("x-user-role", session.role);

  if (isApi) {
    const isAdminApi = pathname.startsWith("/api/admin");
    const isAuthApi = pathname.startsWith("/api/auth");
    if (session.role === "SUPER_ADMIN" && !isAdminApi && !isAuthApi) {
      return NextResponse.json(
        { error: "Forbidden: Super Admin tidak dapat mengakses data bisnis tenant" },
        { status: 403 },
      );
    }
    if (session.role !== "SUPER_ADMIN" && isAdminApi) {
      return NextResponse.json(
        { error: "Forbidden: Super Admin only" },
        { status: 403 },
      );
    }
  } else {
    const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
    if (session.role === "SUPER_ADMIN" && !isAdminRoute) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    if (session.role !== "SUPER_ADMIN" && isAdminRoute) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
