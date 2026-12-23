import {
  convexAuthNextjsProxy,
  nextjsProxyRedirect,
} from "@/lib/convexAuth";

export default convexAuthNextjsProxy(async (request, { isAuthenticated }) => {
  const path = request.nextUrl.pathname;
  const authed = await isAuthenticated();

  // Signed-out visitors can't see anything under /admin
  if (path.startsWith("/admin") && !authed) {
    return nextjsProxyRedirect(request, "/login");
  }

  // Signed-in admins don't need the login page
  if (path === "/login" && authed) {
    return nextjsProxyRedirect(request, "/admin");
  }
});

export const config = {
  // Run on everything except the /auth handlers (they set their own cookies)
  // and Next.js internals.
  matcher: ["/((?!auth(?:/|$)|_next/static|_next/image|favicon.ico).*)"],
};