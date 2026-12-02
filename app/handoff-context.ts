export const handoffReasons = {
  human_requested: "Pidió hablar con una persona",
  outside_scope: "Consulta fuera del alcance de Lina",
  verification_failed: "Se agotaron los intentos de verificación",
  needs_review: "El caso necesita revisión humana",
} as const;

export const handoffQuestions = {
  account: "Número de cuenta",
  postal_code: "Código postal",
  order: "Número de pedido",
  new_address: "Nueva dirección de entrega",
  confirmation: "Confirmación para cambiar la dirección",
  return_reason: "Motivo de la devolución",
  issue: "Descripción de la consulta",
} as const;

export type HandoffContext = {
  reason: keyof typeof handoffReasons;
  questions: (keyof typeof handoffQuestions)[];
};

export const handoffEvent = "novamart:handoff";
const storageKey = "novamart-handoff";

export function parseHandoff(reason: unknown, questions: unknown): HandoffContext {
  const knownReason = typeof reason === "string" && Object.hasOwn(handoffReasons, reason)
    ? reason as HandoffContext["reason"] : "needs_review";
  const parts = typeof questions === "string" ? questions.split(",").map((part) => part.trim()) : [];
  const knownQuestions = parts.filter((part): part is keyof typeof handoffQuestions => Object.hasOwn(handoffQuestions, part));
  return { reason: knownReason, questions: [...new Set(knownQuestions)] };
}

export function publishHandoff(context: HandoffContext | null) {
  try {
    if (context) sessionStorage.setItem(storageKey, JSON.stringify(context));
    else sessionStorage.removeItem(storageKey);
  } catch { /* The mounted chat also receives the event. */ }
  window.dispatchEvent(new CustomEvent(handoffEvent, { detail: context }));
}

export function readHandoff(): HandoffContext | null {
  try {
    const saved = sessionStorage.getItem(storageKey);
    if (!saved) return null;
    const context = JSON.parse(saved);
    return parseHandoff(context.reason, Array.isArray(context.questions) ? context.questions.join(",") : "");
  } catch {
    return null;
  }
}
