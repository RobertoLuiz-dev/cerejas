import { auth } from "@/lib/auth";
import { canAccess, isStaff } from "@/lib/permissions";
import { Role } from "@prisma/client";
import { NextResponse } from "next/server";

const STAFF_SECTIONS = ["clientes", "pedidos", "agenda", "cobranças", "financeiro", "utilizadores"] as const;
const STAFF_SECTIONS_EN = ["customers", "orders", "schedule", "invoices", "finance", "users"] as const;
const STAFF_SECTION_MAP: Record<(typeof STAFF_SECTIONS_EN)[number], (typeof STAFF_SECTIONS)[number]> = {
  customers: "clientes",
  orders: "pedidos",
  schedule: "agenda",
  invoices: "cobranças",
  finance: "financeiro",
  users: "utilizadores",
};
const LEGACY_CUSTOMER_SECTIONS = ["pedidos", "fatura", "agenda", "perfil", "checkout"] as const;
const CUSTOMER_SECTIONS = ["orders", "invoices", "schedule", "profile", "checkout"] as const;

export default auth((req) => {
  const { nextUrl, auth: session } = req;
  const isLegacyLogin = nextUrl.pathname === "/auth/login";
  const isDashboardHome = nextUrl.pathname === "/dashboard";
  const isStaffHome = nextUrl.pathname === "/staff";
  const legacyStaffSection = STAFF_SECTIONS.find(
    (item) => nextUrl.pathname === `/dashboard/${item}` || nextUrl.pathname.startsWith(`/dashboard/${item}/`)
  );
  const staffSection = STAFF_SECTIONS_EN.find(
    (item) => nextUrl.pathname === `/staff/${item}` || nextUrl.pathname.startsWith(`/staff/${item}/`)
  );
  const isStaffArea = isDashboardHome || isStaffHome || !!legacyStaffSection || !!staffSection;
  const isPortalHome = nextUrl.pathname === "/portal";
  const isCustomerHome = nextUrl.pathname === "/customer";
  const legacyCustomerSection = LEGACY_CUSTOMER_SECTIONS.find(
    (item) => nextUrl.pathname === `/portal/${item}` || nextUrl.pathname.startsWith(`/portal/${item}/`)
  );
  const customerSection = CUSTOMER_SECTIONS.find(
    (item) => nextUrl.pathname === `/customer/${item}` || nextUrl.pathname.startsWith(`/customer/${item}/`)
  );
  const isClienteArea = isPortalHome || isCustomerHome || !!legacyCustomerSection || !!customerSection;
  const isProtected = isStaffArea || isClienteArea;
  const isInternalApi =
    nextUrl.pathname.startsWith("/api/") && !nextUrl.pathname.startsWith("/api/auth");

  if (!session && isInternalApi) {
    return NextResponse.json({ error: "Nao autenticado" }, { status: 401 });
  }

  if (!session && isLegacyLogin) {
    const callbackFromQuery = nextUrl.searchParams.get("callbackUrl");
    const callbackUrl = callbackFromQuery?.startsWith("/") ? callbackFromQuery : "/staff";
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
    const defaultHome = role === Role.CLIENTE ? "/customer" : "/staff";
    const safeCallbackUrl = callbackUrl?.startsWith("/") ? callbackUrl : defaultHome;
    return NextResponse.redirect(new URL(safeCallbackUrl, req.url));
  }

  if (session?.user?.role) {
    const role = session.user.role as Role;
    if (isStaffArea && !isStaff(role)) {
      return NextResponse.redirect(new URL("/customer", req.url));
    }
    if (isClienteArea && isStaff(role)) {
      return NextResponse.redirect(new URL("/staff", req.url));
    }
    const sectionKey = staffSection ? STAFF_SECTION_MAP[staffSection] : legacyStaffSection;
    if (sectionKey && !canAccess(sectionKey, role)) {
      return NextResponse.redirect(new URL("/staff", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)$).*)"],
};
