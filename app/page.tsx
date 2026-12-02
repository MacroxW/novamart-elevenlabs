import Image from "next/image";
import Link from "next/link";
import { catalog } from "./demo-data";
import { ProductSharedElement } from "./product-shared-element";
import Scenarios from "./scenarios";
import { SectionLink } from "./section-link";
import SupportConsole from "./support-console";

export default function Home() {
  return <main className="wrap">
      <section className="hero" aria-labelledby="hero-title">
        <p className="eyebrow">Centro de ayuda · Demo con datos ficticios</p>
        <h1 id="hero-title">¿En qué podemos ayudarte?</h1>
        <p className="intro">Lina, la asistente virtual de NovaMart, te ayuda a seguir un pedido, solicitar un cambio de dirección o resolver dudas sobre una compra.</p>
        <SectionLink className="widget-guide" href="/#pruebas">Elegí una prueba ↓</SectionLink>
        <p className="widget-hint">Después abrí a Lina en la esquina inferior derecha.</p>
      </section>
      <section className="section" id="catalogo" tabIndex={-1} aria-labelledby="catalog-title">
        <h2 id="catalog-title">Catálogo de NovaMart</h2>
        <p className="section-intro">Compará productos y preguntale a Lina cuál te conviene. Precios de referencia en USD.</p>
        <nav className="catalog-links" aria-label="Categorías">
          {catalog.map(({ id, category }) => <SectionLink href={`/#${id}`} key={id}>{category}</SectionLink>)}
        </nav>
        {catalog.map(({ id, category, products }) => <div className="category" id={id} tabIndex={-1} key={id}>
          <h3 className="category-title">{category}</h3>
          <ul className="product-grid">{products.map((product) => <li className="product" id={product.image} tabIndex={-1} key={product.image}>
            <Link className="product-link" href={`/productos/${product.image}`} prefetch={true} aria-labelledby={`title-${product.image}`}>
              <ProductSharedElement slug={product.image} part="image">
                <div className="product-image">
                  <Image src={`/products/${product.image}.webp`} alt={product.alt} fill unoptimized loading="eager" />
                </div>
              </ProductSharedElement>
              <div className="product-copy">
                <ProductSharedElement slug={product.image} part="title">
                  <h4 id={`title-${product.image}`}>{product.name}</h4>
                </ProductSharedElement>
                <p>{product.description}</p>
                <p className="price">USD {product.price}</p>
              </div>
            </Link>
          </li>)}</ul>
        </div>)}
      </section>
      <SupportConsole />
      <section className="section support-contact" id="atencion" tabIndex={-1} aria-labelledby="contact-title">
        <div>
          <h2 id="contact-title">Atención NovaMart</h2>
          <p>Pedí ayuda a una persona si Lina no puede resolver tu consulta.</p>
        </div>
        <a className="widget-guide" href="tel:+5491150243087">Llamar al +54 9 11 5024-3087</a>
      </section>
      <section className="section tests" id="pruebas" tabIndex={-1} aria-labelledby="tests-title">
        <h2 id="tests-title">Probá a Lina</h2>
        <p className="section-intro">Copiá un mensaje, abrí el widget y elegí <strong>Mensaje</strong>. Empezá una conversación nueva para cada caso y usá solo datos ficticios.</p>
        <Scenarios />
      </section>
    </main>;
}
