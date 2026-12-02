import { createElement } from "react";
import { catalog } from "./demo-data";
import Scenarios from "./scenarios";

const agentId = process.env.NOVAMART_AGENT_ID || "agent_4101m8vkgt8rfjdse6jgvtbjyx1n";

export default function Home() {
  return <>
    <header className="masthead"><div className="wrap top">
      <a className="brand" href="/">NovaMart<span>.</span></a>
      <nav aria-label="Secciones"><a href="#catalogo">Catálogo</a><a href="#pruebas">Probar a Lina</a></nav>
    </div></header>
    <main className="wrap">
      <section className="hero" aria-labelledby="hero-title">
        <p className="eyebrow">Centro de ayuda · Demo con datos ficticios</p>
        <h1 id="hero-title">¿En qué podemos ayudarte?</h1>
        <p className="intro">Lina, la asistente virtual de NovaMart, te ayuda a seguir un pedido, solicitar un cambio de dirección o resolver dudas sobre una compra.</p>
        <a className="widget-guide" href="#pruebas">Elegí una prueba ↓</a>
        <p className="widget-hint">Después abrí a Lina en la esquina inferior derecha.</p>
      </section>
      <section className="section" id="catalogo" aria-labelledby="catalog-title">
        <h2 id="catalog-title">Catálogo de NovaMart</h2>
        <p className="section-intro">Compará productos y preguntale a Lina cuál te conviene. Precios de referencia en USD.</p>
        {catalog.map(({ category, products }) => <div className="category" key={category}>
          <h3 className="category-title">{category}</h3>
          <ul className="product-grid">{products.map((product) => <li className="product" key={product.name}>
            <h4>{product.name}</h4>
            <p>{product.description}</p>
            <p className="price">USD {product.price}</p>
          </li>)}</ul>
        </div>)}
      </section>
      <section className="section tests" id="pruebas" aria-labelledby="tests-title">
        <h2 id="tests-title">Probá a Lina</h2>
        <p className="section-intro">Copiá un mensaje, abrí el widget y elegí <strong>Mensaje</strong>. Empezá una conversación nueva para cada caso y usá solo datos ficticios.</p>
        <Scenarios />
      </section>
    </main>
    <footer className="wrap"><p>NovaMart es una tienda ficticia. Usá solo datos de demostración.</p></footer>
    {createElement("elevenlabs-convai", { "agent-id": agentId })}
    <script src="https://unpkg.com/@elevenlabs/convai-widget-embed" async />
  </>;
}
