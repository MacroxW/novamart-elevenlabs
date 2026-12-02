import { createHmac, timingSafeEqual } from "node:crypto";

const accounts = new Map([
  ["10000001", { postalCode: "94107", name: "Camila Rojas" }],
  ["10000002", { postalCode: "10001", name: "Diego Fuentes" }],
]);

const orders = new Map([
  ["12345", {
    owner: "10000001", status: "shipped", status_label: "enviado",
    items: [{ name: "Audífonos Nova X1", qty: 1 }], expected_delivery_date: "2026-11-05",
  }],
  ["67890", {
    owner: "10000001", status: "processing", status_label: "en procesamiento",
    items: [{ name: "Parlante Nova Mini", qty: 2 }], expected_delivery_date: "2026-11-08",
  }],
]);

const maxBodyBytes = 4096;
const tokenLifetimeSeconds = 300;
type Body = Record<string, unknown>;

function json(body: Body, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function equal(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function signature(data: string, secret: string) {
  return createHmac("sha256", secret).update(data).digest("base64url");
}

function nowSeconds() {
  return Math.floor(Date.now() / 1000);
}

function issueToken(account: string, secret: string) {
  const claims = { sub: account, exp: nowSeconds() + tokenLifetimeSeconds };
  const data = Buffer.from(JSON.stringify(claims)).toString("base64url");
  return `${data}.${signature(data, secret)}`;
}

function verifiedAccount(token: unknown, secret: string): string | undefined {
  if (typeof token !== "string" || token.length > 512) return;
  const parts = token.split(".");
  if (parts.length !== 2 || !/^[A-Za-z0-9_-]+$/.test(parts[0])) return;
  const [data, supplied] = parts;
  if (!equal(supplied, signature(data, secret))) return;
  try {
    const { sub, exp } = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (typeof sub === "string" && accounts.has(sub) && Number.isSafeInteger(exp) && exp > nowSeconds()) return sub;
  } catch {
    return;
  }
}

function string(body: Body, key: string) {
  const value = body[key];
  return typeof value === "string" ? value.trim() : "";
}

function route(handler: (body: Body, verificationSecret: string) => Response) {
  return async (request: Request) => {
    const webhookSecret = process.env.NOVAMART_WEBHOOK_SECRET;
    const verificationSecret = process.env.NOVAMART_VERIFICATION_SECRET;
    if (!webhookSecret || !verificationSecret || webhookSecret.length < 32 ||
        verificationSecret.length < 32 || webhookSecret === verificationSecret) {
      return json({ error: "service_unavailable" }, 503);
    }
    if (!equal(request.headers.get("authorization") ?? "", `Bearer ${webhookSecret}`)) {
      return json({ error: "unauthorized" }, 401);
    }
    if (request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
      return json({ error: "expected_json" }, 415);
    }
    if (Number(request.headers.get("content-length")) > maxBodyBytes) {
      return json({ error: "body_too_large" }, 413);
    }
    let body: Body;
    try {
      const text = await request.text();
      if (Buffer.byteLength(text) > maxBodyBytes) return json({ error: "body_too_large" }, 413);
      const parsed: unknown = JSON.parse(text);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return json({ error: "invalid_body" }, 400);
      }
      body = parsed as Body;
    } catch {
      return json({ error: "invalid_json" }, 400);
    }
    return handler(body, verificationSecret);
  };
}

export function verifyIdentityData(body: Body, secret: string) {
  const number = string(body, "account_number");
  const postal = string(body, "postal_code") || string(body, "postcode");
  const account = accounts.get(number);
  if (!account || account.postalCode !== postal) return json({ success: false });
  return json({ success: true, customer_name: account.name, account_number: number, verification_token: issueToken(number, secret) });
}

export function lookupOrderData(body: Body, secret: string) {
  const owner = verifiedAccount(body.verification_token, secret);
  if (!owner) return json({ error: "verification_required" }, 401);
  const orderId = string(body, "order_id");
  if (!/^\d{5,12}$/.test(orderId)) return json({ error: "invalid_order_id" }, 400);
  const order = orders.get(orderId);
  if (!order || order.owner !== owner) return json({ status: "not_found" });
  const { status, status_label, items, expected_delivery_date } = order;
  return json({ order_id: orderId, status, status_label, items, expected_delivery_date });
}

export function updateShippingAddressData(body: Body, secret: string) {
  const owner = verifiedAccount(body.verification_token, secret);
  const number = string(body, "account_number");
  if (!owner || owner !== number) return json({ success: false, error: "verification_required" }, 401);
  const orderId = string(body, "order_id");
  const address = string(body, "new_address");
  if (!/^\d{5,12}$/.test(orderId) || address.length < 8 || address.length > 350) {
    return json({ success: false, error: "invalid_request" }, 400);
  }
  const order = orders.get(orderId);
  if (!order || order.owner !== owner) return json({ success: false, error: "not_found" });
  if (order.status !== "processing") return json({ success: false, error: "order_not_pending" });
  return json({ success: true, updated_at: new Date().toISOString() });
}

export function openReturnRequest(body: Body, secret: string) {
  const owner = verifiedAccount(body.verification_token, secret);
  if (!owner) return json({ success: false, error: "verification_required" }, 401);

  const orderId = string(body, "order_id");
  const order = orders.get(orderId);
  if (!order || order.owner !== owner) return json({ success: false, error: "not_found" }, 404);
  if (order.status !== "shipped") return json({ success: false, error: "order_not_shipped" }, 409);
  const reason = string(body, "reason");
  if (!["damaged", "wrong_item", "changed_mind", "other"].includes(reason)) {
    return json({ success: false, error: "invalid_reason" }, 400);
  }

  const reference = signature(`return-demo:${owner}:${orderId}`, secret).slice(0, 12);
  return json({ success: true, reference: `DEV-${reference}`, status: "pending_review" });
}

export const verifyIdentity = route(verifyIdentityData);
export const lookupOrder = route(lookupOrderData);
export const updateShippingAddress = route(updateShippingAddressData);
