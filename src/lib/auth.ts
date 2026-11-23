import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify, SignJWT } from "jose";
import type { Role, SessionData } from "./types";

const COOKIE_NAME = "pmd_cdd_session";
const MAX_AGE_SECONDS = 60 * 60 * 10;

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be configured with at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function createSession(session: SessionData) {
  const token = await new SignJWT({ role: session.role, name: session.name })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(secretKey());

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSession(): Promise<SessionData | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secretKey());
    if ((payload.role !== "PMD" && payload.role !== "CDD") || typeof payload.name !== "string") {
      return null;
    }
    return { role: payload.role, name: payload.name };
  } catch {
    return null;
  }
}

export async function requireSession(allowedRoles?: Role[]): Promise<SessionData> {
  const session = await getSession();
  if (!session) return redirect("/login");
  if (allowedRoles && !allowedRoles.includes(session.role)) return redirect("/dashboard");
  return session;
}
