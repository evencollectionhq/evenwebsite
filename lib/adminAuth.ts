// Server-only: password login for /admin. The cookie holds an HMAC of the password,
// so changing ADMIN_PASSWORD signs everyone out.
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "even_admin";
const MAX_AGE = 60 * 60 * 12; // 12 hours

function token(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return null;
  return createHmac("sha256", pw).update("even-admin-session").digest("hex");
}

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPassword(password: string): boolean {
  const pw = process.env.ADMIN_PASSWORD;
  return Boolean(pw) && same(password, pw as string);
}

export async function isAdmin(): Promise<boolean> {
  const expected = token();
  if (!expected) return false;
  const value = (await cookies()).get(ADMIN_COOKIE)?.value;
  return Boolean(value) && same(value as string, expected);
}

export async function startSession() {
  (await cookies()).set(ADMIN_COOKIE, token() as string, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(ADMIN_COOKIE);
}
