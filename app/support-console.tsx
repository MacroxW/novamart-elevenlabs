"use client";

import { useEffect, useState, type FormEvent } from "react";
import { SectionLink } from "./section-link";

type Order = {
  order_id: string;
  status: string;
  status_label: string;
  items: { name: string; qty: number }[];
  expected_delivery_date: string;
};
type Action = "verify" | "lookup" | "change" | "return" | "reset";
type ResponseData = Partial<Order> & {
  success?: boolean;
  attemptsLeft?: number;
  reference?: string;
  error?: string;
};
const receiptKey = "novamart-demo-return-reference";
const messages: Record<string, string> = {
  attempt_limit: "Se agotaron los tres intentos. Podés contactar a Atención NovaMart.",
  invalid_order_id: "Ingresá un número de pedido válido.",
  order_not_pending: "Solo se puede cambiar la dirección de un pedido pendiente.",
  order_not_shipped: "Podés solicitar la revisión de una devolución cuando el pedido figure enviado.",
  not_found: "No se encontró ese pedido para la cuenta verificada.",
  invalid_reason: "Elegí un motivo para la devolución.",
  confirmation_required: "Confirmá la dirección nueva antes de enviar el cambio.",
  invalid_request: "Revisá los datos que ingresaste.",
  service_unavailable: "La gestión está temporalmente fuera de servicio. Podés contactar a Atención NovaMart.",
};

export default function SupportConsole() {
  const [verified, setVerified] = useState(false);
  const [attempts, setAttempts] = useState(3);
  const [order, setOrder] = useState<Order | null>(null);
  const [receipt, setReceipt] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try { setReceipt(localStorage.getItem(receiptKey) ?? ""); } catch { /* Storage may be disabled. */ }
  }, []);

  async function submit(action: Action, fields: Record<string, string | boolean> = {}) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/atencion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...fields }),
      });
      const result: ResponseData = await response.json();
      if (typeof result.attemptsLeft === "number") setAttempts(result.attemptsLeft);
      if (result.error === "verification_required") {
        setVerified(false);
        setOrder(null);
        setAttempts(3);
        setMessage("La verificación venció. Volvé a verificar la cuenta.");
        return;
      }
      if (!response.ok || result.error) {
        if (action === "lookup") setOrder(null);
        setMessage(messages[result.error ?? ""] ?? "No pudimos completar la gestión. Intentá nuevamente.");
        return;
      }
      switch (action) {
        case "reset":
          setVerified(false);
          setOrder(null);
          setAttempts(3);
          break;
        case "verify":
          setVerified(result.success === true);
          if (!result.success) {
            setMessage(result.attemptsLeft
              ? `Los datos no coinciden. Intentos restantes: ${result.attemptsLeft}.`
              : messages.attempt_limit);
          } else {
            setMessage("Cuenta verificada. Ya podés consultar el pedido.");
          }
          break;
        case "lookup":
          if (!result.order_id) {
            setOrder(null);
            setMessage(messages.not_found);
          } else {
            setOrder(result as Order);
            setMessage("Pedido encontrado.");
          }
          break;
        case "change":
          setMessage("Cambio de dirección confirmado en la demo.");
          break;
        case "return":
          if (result.reference) {
            setReceipt(result.reference);
            try { localStorage.setItem(receiptKey, result.reference); } catch { /* Keep the receipt in view. */ }
            setMessage("Solicitud de prueba creada para revisión.");
          }
          break;
      }
    } catch {
      setMessage("No se pudo conectar. Intentá nuevamente.");
    } finally {
      setBusy(false);
    }
  }

  function onForm(event: FormEvent<HTMLFormElement>, action: Action) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    return submit(action, { ...fields, ...(action === "change" && { confirmed: fields.confirmed === "on" }) });
  }

  return <section className="section support-console" id="gestion" tabIndex={-1} aria-labelledby="support-title">
    <h2 id="support-title">Gestioná tu pedido</h2>
    <p className="section-intro">Consultá el estado, cambiá la dirección de un pedido pendiente o iniciá una devolución de prueba.</p>
    <p className="support-fixtures">Cuenta de prueba <strong>10000001</strong> · Código postal <strong>94107</strong> · Pedido enviado <strong>12345</strong> · Pedido pendiente <strong>67890</strong></p>
    <div className="support-grid">
      <article className="scenario">
        <h3>{verified ? "Buscá tu pedido" : "Verificá tu cuenta"}</h3>
        {!verified && attempts > 0 && <form key="verify" onSubmit={(event) => void onForm(event, "verify")}>
          <label>Número de cuenta<input name="account_number" inputMode="numeric" pattern="[0-9]{8}" required /></label>
          <label>Código postal<input name="postal_code" autoComplete="off" inputMode="numeric" pattern="[0-9]{5}" required /></label>
          <button className="copy-button" disabled={busy}>Verificar</button>
        </form>}
        {!verified && attempts === 0 && <p>Se agotaron los intentos. <SectionLink href="/#atencion">Contactá a Atención NovaMart</SectionLink>.</p>}
        {verified && <>
          <form key="lookup" onSubmit={(event) => void onForm(event, "lookup")}>
            <label>Número de pedido<input name="order_id" inputMode="numeric" pattern="[0-9]{5,12}" required /></label>
            <button className="copy-button" disabled={busy}>Consultar pedido</button>
          </form>
          {order && <div className="support-order">
            <p><strong>Estado</strong> · {order.status_label}</p>
            <p><strong>Entrega estimada de la demo</strong> · <time dateTime={order.expected_delivery_date}>{order.expected_delivery_date}</time></p>
            <ul>{order.items.map((item) => <li key={item.name}>{item.name} × {item.qty}</li>)}</ul>
          </div>}
          {order?.status === "processing" && <form key={order.order_id} onSubmit={(event) => void onForm(event, "change")}>
            <label>Nueva dirección de prueba<input name="new_address" autoComplete="off" minLength={8} maxLength={350} required /></label>
            <label className="support-checkbox"><input name="confirmed" type="checkbox" required />Confirmo el cambio de dirección para este pedido.</label>
            <button className="copy-button" disabled={busy}>Cambiar dirección</button>
          </form>}
        </>}
        {(verified || attempts === 0) && <button type="button" className="support-reset" disabled={busy} onClick={() => void submit("reset")}>Nueva gestión</button>}
      </article>
      <article className="scenario" id="devoluciones" tabIndex={-1}>
        <h3>Solicitar una devolución</h3>
        <p>Verificá tu cuenta y consultá un pedido enviado para crear una solicitud de revisión.</p>
        {order?.status === "shipped" && <form key={order.order_id} onSubmit={(event) => void onForm(event, "return")}>
          <label>Motivo<select name="reason" defaultValue="" required>
            <option value="" disabled>Elegí un motivo</option>
            <option value="damaged">Producto dañado</option>
            <option value="wrong_item">Artículo incorrecto</option>
            <option value="changed_mind">Cambié de opinión</option>
            <option value="other">Otro motivo</option>
          </select></label>
          <button className="copy-button" disabled={busy}>Crear solicitud de prueba</button>
        </form>}
        {receipt && <div className="support-order"><p><strong>Último comprobante de prueba</strong></p>
          <p><code>{receipt}</code></p><p>Pendiente de revisión en la demo. Se guarda en este navegador.</p>
        </div>}
      </article>
    </div>
    <p className="copy-status" role="status">{busy ? "Procesando…" : message}</p>
  </section>;
}
