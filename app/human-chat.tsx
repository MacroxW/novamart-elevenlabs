"use client";

import { useEffect, useState, type FormEvent } from "react";
import { handoffEvent, handoffQuestions, handoffReasons, readHandoff, type HandoffContext } from "./handoff-context";

export default function HumanChat() {
  const [context, setContext] = useState<HandoffContext | null>(null);
  const [messages, setMessages] = useState<string[]>([]);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    setContext(readHandoff());
    const update = (event: Event) => {
      const next = (event as CustomEvent<HandoffContext | null>).detail;
      setContext(next);
      if (!next) {
        setMessages([]);
        setDraft("");
      }
    };
    window.addEventListener(handoffEvent, update);
    return () => window.removeEventListener(handoffEvent, update);
  }, []);

  function addNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setMessages((previous) => [...previous, text]);
    setDraft("");
  }

  return <section className="section support-contact" id="atencion" tabIndex={-1} aria-labelledby="contact-title">
    <h2 id="contact-title">Atención NovaMart</h2>
    <p className="section-intro">Continuá acá cuando tu consulta necesite revisión humana.</p>
    <div className="human-grid">
      <aside className="scenario human-context" aria-labelledby="handoff-title">
        <h3 id="handoff-title">Contexto de Lina</h3>
        {context ? <>
          <p className="human-reason">{handoffReasons[context.reason]}</p>
          <h4>Preguntas que ya te hizo</h4>
          {context.questions.length ? <ul>
            {context.questions.map((question) => <li key={question}>{handoffQuestions[question]}</li>)}
          </ul> : <p>Lina no indicó preguntas previas para este caso.</p>}
          <p className="human-note">Se muestran los temas de las preguntas. Tus respuestas quedan en la conversación con Lina.</p>
        </> : <p>Cuando Lina derive una consulta, vas a ver acá el motivo y las preguntas anteriores.</p>}
      </aside>
      <div className="scenario human-chat">
        <header className="human-chat-header">
          <h3>Chat con Atención</h3>
          <span>Demo</span>
        </header>
        <div className="human-chat-log" role="log" aria-label="Mensajes para Atención">
          <p className="human-message">Podés dejar una nota para continuar el caso. En esta demo, la nota queda en pantalla y no llega a un operador.</p>
          {messages.map((message, index) => <p className="human-message human-message-user" key={index}>{message}</p>)}
        </div>
        <form className="human-compose" onSubmit={addNote}>
          <label htmlFor="human-note">Nota para Atención</label>
          <textarea id="human-note" placeholder="Contá brevemente qué necesitás, con datos ficticios." value={draft}
            onChange={(event) => setDraft(event.target.value)} maxLength={600} rows={3} />
          <button className="copy-button" disabled={!draft.trim()}>Agregar nota</button>
        </form>
      </div>
    </div>
  </section>;
}
