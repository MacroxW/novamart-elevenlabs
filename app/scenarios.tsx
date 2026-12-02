"use client";

import { useState } from "react";
import { scenarios } from "./demo-data";

export default function Scenarios() {
  const [status, setStatus] = useState("");

  async function copy(prompt: string) {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus("Mensaje copiado. Pegalo en el chat de Lina.");
    } catch {
      setStatus("No se pudo copiar. Seleccioná el mensaje y copialo a mano.");
    }
  }

  return <>
    <div className="scenario-grid">{scenarios.map((scenario) => <article className="scenario" key={scenario.title}>
      <p className="topic-label">{scenario.category}</p>
      <h3>{scenario.title}</h3>
      <blockquote>{scenario.prompt}</blockquote>
      <button type="button" className="copy-button" onClick={() => void copy(scenario.prompt)}>Copiar mensaje</button>
      <details>
        <summary>Pasos y resultado esperado</summary>
        <p>{scenario.steps}</p>
        <p><strong>Qué comprobar:</strong> {scenario.expected}</p>
      </details>
    </article>)}</div>
    <p className="copy-status" role="status">{status}</p>
  </>;
}
