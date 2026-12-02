import Image from "next/image";
import { catalog } from "./demo-data";
import LinaWidget from "./lina-widget";
import Scenarios from "./scenarios";
import { SectionLink } from "./section-link";

const agentId = process.env.NOVAMART_AGENT_ID || "agent_4101m8vkgt8rfjdse6jgvtbjyx1n";
const destinations = ["inicio", "catalogo", "pruebas", ...catalog.flatMap(({ id, products }) =>
  [id, ...products.map(({ image }) => image)])];

export default function Home() {
  return <>
    <header className="masthead" id="inicio" tabIndex={-1}><div className="wrap top">
      <SectionLink className="brand" href="#inicio">NovaMart<span>.</span></SectionLink>
      <nav aria-label="Secciones"><SectionLink href="#catalogo">Catálogo</SectionLink><SectionLink href="#pruebas">Probar a Lina</SectionLink></nav>
    </div></header>
    <main className="wrap">
      <section className="hero" aria-labelledby="hero-title">
        <p className="eyebrow">Centro de ayuda · Demo con datos ficticios</p>
        <h1 id="hero-title">¿En qué podemos ayudarte?</h1>
        <p className="intro">Lina, la asistente virtual de NovaMart, te ayuda a seguir un pedido, solicitar un cambio de dirección o resolver dudas sobre una compra.</p>
        <SectionLink className="widget-guide" href="#pruebas">Elegí una prueba ↓</SectionLink>
        <p className="widget-hint">Después abrí a Lina en la esquina inferior derecha.</p>
      </section>
      <section className="section" id="catalogo" tabIndex={-1} aria-labelledby="catalog-title">
        <h2 id="catalog-title">Catálogo de NovaMart</h2>
        <p className="section-intro">Compará productos y preguntale a Lina cuál te conviene. Precios de referencia en USD.</p>
        <nav className="catalog-links" aria-label="Categorías">
          {catalog.map(({ id, category }) => <SectionLink href={`#${id}`} key={id}>{category}</SectionLink>)}
        </nav>
        {catalog.map(({ id, category, products }) => <div className="category" id={id} tabIndex={-1} key={id}>
          <h3 className="category-title">{category}</h3>
          <ul className="product-grid">{products.map((product) => <li className="product" id={product.image} tabIndex={-1} key={product.image}>
            <div className="product-image">
              <Image src={`/products/${product.image}.webp`} alt={product.alt} fill
                sizes="(max-width: 480px) 92vw, (max-width: 760px) 45vw, (max-width: 1020px) 30vw, 235px" />
            </div>
            <div className="product-copy">
              <h4>{product.name}</h4>
              <p>{product.description}</p>
              <p className="price">USD {product.price}</p>
            </div>
          </li>)}</ul>
        </div>)}
      </section>
      <section className="section tests" id="pruebas" tabIndex={-1} aria-labelledby="tests-title">
        <h2 id="tests-title">Probá a Lina</h2>
        <p className="section-intro">Copiá un mensaje, abrí el widget y elegí <strong>Mensaje</strong>. Empezá una conversación nueva para cada caso y usá solo datos ficticios.</p>
        <Scenarios />
      </section>
    </main>
    <footer className="wrap"><p>NovaMart es una tienda ficticia. Usá solo datos de demostración.</p></footer>
    <LinaWidget agentId={agentId} destinations={destinations} />
  </>;
}
