import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./styles.css";

export const metadata: Metadata = {
  title: "Ayuda NovaMart",
  description: "Consultá tus pedidos y resolvé tus dudas con Lina, la asistente virtual de NovaMart.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="es"><body>{children}</body></html>;
}
