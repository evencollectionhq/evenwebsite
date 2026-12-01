/** Routes that use a light (non-transparent-over-hero) navbar treatment. */
export const LIGHT_HEADER_PREFIXES = [
  "/magazine",
  "/contact",
  "/faqs",
  "/apply",
  "/privacy",
  "/terms",
  "/winter/stay",
  "/winter/hotel",
  "/winter/experience",
  "/winter/move",
  "/summer/stay",
  "/summer/hotel",
  "/summer/experience",
  "/summer/move",
] as const;

export function isLightHeader(pathname: string) {
  if (pathname === "/") return false;
  return LIGHT_HEADER_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + "/") || pathname.startsWith(p),
  );
}

export function isDetailPath(pathname: string) {
  return (
    /\/(winter|summer)\/(stay|hotel|experience|move)\//.test(pathname) ||
    /\/(winter|summer)\/move\/[^/]+$/.test(pathname)
  );
}

export function isKnownAppPath(pathname: string) {
  const known = [
    "/",
    "/winter",
    "/summer",
    "/concierge-services",
    "/membership",
    "/magazine",
    "/about",
    "/contact",
    "/faqs",
    "/apply",
    "/privacy",
    "/terms",
    "/destinations/courchevel",
  ];
  if (known.includes(pathname)) return true;
  if (pathname.startsWith("/magazine/")) return true;
  if (pathname.startsWith("/destinations/")) return true;
  if (/^\/(winter|summer)(\/|$)/.test(pathname)) return true;
  return false;
}
