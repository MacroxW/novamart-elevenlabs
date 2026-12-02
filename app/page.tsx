import { createElement } from "react";

const agentId = process.env.NOVAMART_AGENT_ID || "agent_4101m8vkgt8rfjdse6jgvtbjyx1n";

const topics = [
  ["Estado de un pedido", "Consultá el estado, los artículos y la fecha de entrega estimada."],
  ["Cambiar una dirección", "Si el pedido sigue pendiente, Lina puede ayudarte a solicitar un cambio."],
  ["Productos y devoluciones", "Preguntá por productos del catálogo, envíos, garantía o condiciones de devolución."],
];

export default function Home() {
  return <>
    <header className="masthead"><div className="wrap top">
      <a className="brand" href="/">NovaMart<span>.</span></a>
      <span className="badge">Demo con datos ficticios</span>
    </div></header>
    <main className="wrap">
      <section className="hero" aria-labelledby="hero-title">
        <p className="eyebrow">Centro de ayuda</p>
        <h1 id="hero-title">¿En qué podemos ayudarte?</h1>
        <p className="intro">Lina, la asistente virtual de NovaMart, te ayuda a seguir un pedido, solicitar un cambio de dirección o resolver dudas sobre una compra.</p>
        <p className="widget-guide">Abrí el widget en la esquina inferior derecha ↘</p>
      </section>
      <section className="topics" aria-labelledby="topics-title">
        <h2 id="topics-title">¿Qué necesitás resolver?</h2>
        <div className="grid">{topics.map(([title, description]) => <article key={title}>
          <h3>{title}</h3><p>{description}</p>
        </article>)}</div>
      </section>
    </main>
    <footer className="wrap"><p>NovaMart es una tienda ficticia. Usá solo datos de demostración.</p></footer>
    {createElement("elevenlabs-convai", { "agent-id": agentId })}
    <script src="https://unpkg.com/@elevenlabs/convai-widget-embed" async />
  </>;
}
