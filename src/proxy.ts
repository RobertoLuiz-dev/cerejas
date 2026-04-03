import { auth } from "@/lib/auth";
import { canAccess, isStaff } from "@/lib/permissions";
import { Role } from "@prisma/client";
import { NextResponse } from "next/server";

const STAFF_SECTIONS = ["clientes", "pedidos", "agenda", "cobranças", "financeiro", "utilizadores"] as const;
const CLIENTE_SECTIONS = ["pedidos", "fatura", "agenda", "perfil"] as const;

export default auth((req) => {
  const { nextUrl, auth: session } = req;
  const isLegacyLogin = nextUrl.pathname === "/auth/login";
  const isDashboardHome = nextUrl.pathname === "/dashboard";
  const staffSection = STAFF_SECTIONS.find(
    (item) => nextUrl.pathname === `/dashboard/${item}` || nextUrl.pathname.startsWith(`/dashboard/${item}/`)
  );
  const isStaffArea = isDashboardHome || !!staffSection;
  const isPortalHome = nextUrl.pathname === "/portal";
  const clienteSection = CLIENTE_SECTIONS.find(
    (item) => nextUrl.pathname === `/portal/${item}` || nextUrl.pathname.startsWith(`/portal/${item}/`)
  );
  const isClienteArea = isPortalHome || !!clienteSection;
  const isProtected = isStaffArea || isClienteArea;
  const isInternalApi =
    nextUrl.pathname.startsWith("/api/") && !nextUrl.pathname.startsWith("/api/auth");

  if (!session && isInternalApi) {
    return NextResponse.json({ error: "Nao autenticado" }, { status: 401 });
  }

  if (!session && isLegacyLogin) {
    const callbackFromQuery = nextUrl.searchParams.get("callbackUrl");
    const callbackUrl = callbackFromQuery?.startsWith("/") ? callbackFromQuery : "/dashboard";
    const landingUrl = new URL("/", req.url);
    landingUrl.searchParams.set("auth", "1");
    landingUrl.searchParams.set("callbackUrl", callbackUrl);

    const mode = nextUrl.searchParams.get("mode");
    if (mode === "register" || mode === "login") {
      landingUrl.searchParams.set("mode", mode);
    }

    return NextResponse.redirect(landingUrl);
  }

  if (!session && isProtected) {
    const landingUrl = new URL("/", req.url);
    landingUrl.searchParams.set("auth", "1");
    landingUrl.searchParams.set("callbackUrl", `${nextUrl.pathname}${nextUrl.search}`);
    return NextResponse.redirect(landingUrl);
  }

  if (session && isLegacyLogin) {
    const callbackUrl = nextUrl.searchParams.get("callbackUrl");
    const role = session.user?.role as Role | undefined;
    const defaultHome = role === Role.CLIENTE ? "/portal" : "/dashboard";
    const safeCallbackUrl = callbackUrl?.startsWith("/") ? callbackUrl : defaultHome;
    return NextResponse.redirect(new URL(safeCallbackUrl, req.url));
  }

  if (session?.user?.role) {
    const role = session.user.role as Role;
    if (isStaffArea && !isStaff(role)) {
      return NextResponse.redirect(new URL("/portal", req.url));
    }
    if (isClienteArea && isStaff(role)) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    if (staffSection && !canAccess(staffSection, role)) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)$).*)"],
};
