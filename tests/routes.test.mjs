import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { POST as verify } from "../app/api/verify_identity/route.ts";
import { POST as lookup } from "../app/api/lookup_order/route.ts";
import { POST as update } from "../app/api/update_shipping_address/route.ts";

const webhook = "mock-webhook-secret-0123456789-abcdef";
const signingKey = "mock-signing-secret-different-987654321";
const camila = "10000001";
const diego = "10000002";
const address = "Avenida de los Ejemplos 123, Ciudad de Prueba";
process.env.NOVAMART_WEBHOOK_SECRET = webhook;
process.env.NOVAMART_VERIFICATION_SECRET = signingKey;

async function request(handler, body, authorization = `Bearer ${webhook}`) {
  const response = await handler(new Request("http://localhost/api/demo", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: authorization },
    body: JSON.stringify(body),
  }));
  return [response.status, await response.json()];
}

async function token(number = camila, postal = "94107") {
  const [status, result] = await request(verify, { account_number: number, postcode: postal });
  assert.equal(status, 200);
  assert.equal(result.success, true);
  assert.equal(typeof result.verification_token, "string");
  return result.verification_token;
}

test("rechaza llamadas sin el secreto del webhook", async () => {
  for (const handler of [verify, lookup, update]) {
    assert.deepEqual(await request(handler, {}, ""), [401, { error: "unauthorized" }]);
  }
});

test("verificación válida y combinación inválida", async () => {
  const [status, result] = await request(verify, { account_number: camila, postal_code: "94107" });
  assert.equal(status, 200);
  assert.equal(result.customer_name, "Camila Rojas");
  assert.ok(result.verification_token);
  assert.deepEqual(await request(verify, { account_number: camila, postal_code: "00000" }), [200, { success: false }]);
});

test("el pedido enviado devuelve datos limitados y el inexistente no se inventa", async () => {
  const verification_token = await token();
  const [status, order] = await request(lookup, { order_id: "12345", verification_token });
  assert.equal(status, 200);
  assert.equal(order.status, "shipped");
  assert.equal(order.items[0].name, "Audífonos Nova X1");
  assert.equal("shipping_address" in order, false);
  assert.deepEqual(await request(lookup, { order_id: "99999", verification_token }), [200, { status: "not_found" }]);
});

test("sin token, con token vencido o adulterado no se puede consultar ni modificar", async () => {
  const claims = Buffer.from(JSON.stringify({ sub: camila, exp: 1 })).toString("base64url");
  const expired = `${claims}.${createHmac("sha256", signingKey).update(claims).digest("base64url")}`;
  const valid = await token();
  const tampered = `${valid.slice(0, -1)}${valid.endsWith("X") ? "Y" : "X"}`;
  for (const verification_token of [undefined, expired, tampered]) {
    for (const handler of [lookup, update]) {
      const [status, body] = await request(handler, { account_number: camila, order_id: "67890", new_address: address, verification_token });
      assert.equal(status, 401);
      assert.equal(body.error, "verification_required");
    }
  }
});

test("el token de otra cuenta no habilita ver ni cambiar el pedido", async () => {
  const verification_token = await token(diego, "10001");
  assert.deepEqual(await request(lookup, { order_id: "12345", verification_token }), [200, { status: "not_found" }]);
  assert.deepEqual(await request(update, { account_number: camila, order_id: "67890", new_address: address, verification_token }), [401, { success: false, error: "verification_required" }]);
  assert.deepEqual(await request(update, { account_number: diego, order_id: "67890", new_address: address, verification_token }), [200, { success: false, error: "not_found" }]);
});

test("el cambio simulado funciona para un pedido pendiente y se rechaza para uno enviado", async () => {
  const body = { account_number: camila, new_address: address, verification_token: await token() };
  const [status, pending] = await request(update, { ...body, order_id: "67890" });
  assert.equal(status, 200);
  assert.equal(pending.success, true);
  assert.ok(Number.isFinite(Date.parse(pending.updated_at)));
  assert.equal(JSON.stringify(pending).includes(address), false);
  assert.deepEqual(await request(update, { ...body, order_id: "12345" }), [200, { success: false, error: "order_not_pending" }]);
});
