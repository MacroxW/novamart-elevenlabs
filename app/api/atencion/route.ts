import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { lookupOrderData, openReturnRequest, updateShippingAddressData, verifyIdentityData } from "../../../lib/novamart.ts";

export const runtime = "nodejs";

const cookieName = "novamart_demo_session";
const lifetime = 300;

type Session = { attempts: number; expires: number; token?: string; account?: string; orderId?: string };

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(`support-browser:${payload}`).digest();
}

function readSession(request: NextRequest, secret: string): Session {
  const empty = { attempts: 0, expires: Date.now() + lifetime * 1000 };
  const [payload, signature] = (request.cookies.get(cookieName)?.value ?? "").split(".");
  if (!payload || !signature || payload.length > 1100) return empty;
  const digest = Buffer.from(signature, "base64url");
  const expected = sign(payload, secret);
  if (digest.length !== expected.length || !timingSafeEqual(digest, expected)) return empty;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Session;
    return session.expires > Date.now() ? session : empty;
  } catch {
    return empty;
  }
}

export async function POST(request: NextRequest) {
  const reply = (body: object, status = 200) => NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
  // The demo form uses same-origin browser requests and an HttpOnly session.
  if (request.headers.get("sec-fetch-site") !== "same-origin") return reply({ error: "forbidden" }, 403);
  const secret = process.env.NOVAMART_VERIFICATION_SECRET;
  if (!secret || secret.length < 32) return reply({ error: "service_unavailable" }, 503);

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw) > 2048) return reply({ error: "body_too_large" }, 413);
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return reply({ error: "invalid_request" }, 400);
    body = parsed as Record<string, unknown>;
  } catch {
    return reply({ error: "invalid_request" }, 400);
  }

  const session = readSession(request, secret);
  const withSession = (response: NextResponse) => {
    const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
    response.cookies.set(cookieName, `${payload}.${sign(payload, secret).toString("base64url")}`, {
      httpOnly: true, sameSite: "strict", secure: request.nextUrl.protocol === "https:",
      path: "/api/atencion", expires: new Date(session.expires),
    });
    return response;
  };

  if (body.action === "reset") {
    const response = reply({ success: true });
    response.cookies.set(cookieName, "", { httpOnly: true, sameSite: "strict", path: "/api/atencion", maxAge: 0 });
    return response;
  }

  if (body.action === "verify") {
    if (session.attempts >= 3 && !session.token) return reply({ error: "attempt_limit", attemptsLeft: 0 }, 429);
    // Switching accounts clears the previous verification and selected order.
    delete session.token;
    delete session.account;
    delete session.orderId;
    const result = await verifyIdentityData(body, secret).json();
    if (!result.success) {
      session.attempts++;
      return withSession(reply({ success: false, attemptsLeft: 3 - session.attempts }));
    }
    session.attempts = 0;
    session.expires = Date.now() + lifetime * 1000;
    session.token = result.verification_token;
    session.account = result.account_number;
    return withSession(reply({ success: true }));
  }

  if (!session.token) return reply({ error: "verification_required" }, 401);
  const authorized = { verification_token: session.token, order_id: session.orderId, account_number: session.account };
  switch (body.action) {
    case "lookup": {
      const response = lookupOrderData({ ...authorized, order_id: body.order_id }, secret);
      const result = await response.json();
      session.orderId = result.order_id;
      return withSession(reply(result, response.status));
    }
    case "change":
      if (!session.orderId || body.confirmed !== true) return reply({ error: "confirmation_required" }, 400);
      return updateShippingAddressData({ ...authorized, new_address: body.new_address }, secret);
    case "return":
      if (!session.orderId) return reply({ error: "order_required" }, 400);
      return openReturnRequest({ ...authorized, reason: body.reason }, secret);
    default:
      return reply({ error: "invalid_request" }, 400);
  }
}
