import type { Metadata } from "next";
import type { ReactNode } from "react";
import { catalog, productsBySlug } from "./demo-data";
import LinaWidget from "./lina-widget";
import { SectionLink } from "./section-link";
import "./styles.css";

const agentId = process.env.NOVAMART_AGENT_ID || "agent_4101m8vkgt8rfjdse6jgvtbjyx1n";
const sections = ["inicio", "catalogo", "gestion", "devoluciones", "atencion", "pruebas", ...catalog.map(({ id }) => id)];
const productSlugs = [...productsBySlug.keys()];

export const metadata: Metadata = {
  title: "Ayuda NovaMart",
  description: "Consultá tus pedidos y resolvé tus dudas con Lina, la asistente virtual de NovaMart.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="es"><body>
    <header className="masthead" id="inicio" tabIndex={-1}><div className="wrap top">
      <SectionLink className="brand" href="/#inicio">NovaMart<span>.</span></SectionLink>
      <nav aria-label="Secciones">
        <SectionLink href="/#catalogo">Catálogo</SectionLink>
        <SectionLink href="/#gestion">Pedidos y devoluciones</SectionLink>
        <SectionLink href="/#atencion">Atención</SectionLink>
        <SectionLink href="/#pruebas">Probar a Lina</SectionLink>
      </nav>
    </div></header>
    {children}
    <footer className="wrap"><p>NovaMart es una tienda ficticia. Usá solo datos de demostración.</p></footer>
    <LinaWidget agentId={agentId} sections={sections} productSlugs={productSlugs} />
  </body></html>;
}
