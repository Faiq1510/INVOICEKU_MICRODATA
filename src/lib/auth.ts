import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

import { getJwtSecret } from "@/lib/jwt-secret";

export interface SessionPayload {
  userId: string;
  tenantId: string;
  email: string;
  name: string;
  role: string;
}

export async function createSession(payload: SessionPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret(process.env.JWT_SECRET));
}

export async function verifySession(
  token: string,
): Promise<SessionPayload | null> {
  const secret = getJwtSecret(process.env.JWT_SECRET);

  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ik_session")?.value;
  if (!token) return null;
  return verifySession(token);
}
