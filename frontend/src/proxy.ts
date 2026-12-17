import { NextResponse, type NextRequest } from "next/server";
import { createProxy } from "next-i18next/proxy";
import i18nConfig, { isLanguage, LANGUAGE_COOKIE } from "@/i18n/config";

const i18nProxy = createProxy(i18nConfig);

const ONE_YEAR = 60 * 60 * 24 * 365;

function isHttps(request: NextRequest): boolean {
  const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  return (forwarded ?? request.nextUrl.protocol.replace(":", "")) === "https";
}

/**
 * The library detects the language (cookie → Accept-Language → English) and
 * redirects unprefixed paths. This wrapper remembers the language of the page
 * actually visited, so a choice made with the language switcher sticks.
 */
export function proxy(request: NextRequest) {
  const [, firstSegment = "", ...rest] = request.nextUrl.pathname.split("/");

  // /EN/login → /en/login. The library matches prefixes case-insensitively and
  // would pass it through to a 404 from the root layout.
  const lowercased = firstSegment.toLowerCase();
  if (lowercased !== firstSegment && isLanguage(lowercased)) {
    const url = request.nextUrl.clone();
    url.pathname = `/${[lowercased, ...rest].join("/")}`;
    return NextResponse.redirect(url);
  }

  const response = i18nProxy(request);

  if (
    isLanguage(firstSegment) &&
    request.cookies.get(LANGUAGE_COOKIE)?.value !== firstSegment
  ) {
    response.cookies.set(LANGUAGE_COOKIE, firstSegment, {
      path: "/",
      maxAge: ONE_YEAR,
      sameSite: "lax",
      httpOnly: true,
      // Secure whenever the visit itself was over HTTPS (directly or behind a TLS proxy),
      // so a plain-HTTP deployment (LAN, localhost) can still keep the choice.
      secure: isHttps(request),
    });
  }

  return response;
}

export const config = {
  matcher: [
    {
      // Everything except API routes, Next.js internals and root-level static files.
      source: "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)",
      // Not prefetches: they aren't visits, and saving their language would switch
      // it without a click. Next.js hides these headers inside the proxy, so they
      // can only be excluded here. Prefetched links already carry their language.
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
        { type: "header", key: "sec-purpose", value: ".*prefetch.*" },
      ],
    },
  ],
};
