"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { createElement, useEffect, useRef, useState } from "react";
import { navigateSection } from "./section-link";

type ClientTool = (params: { target?: unknown }) => Promise<string>;
type CallEvent = CustomEvent<{ config: { clientTools?: Record<string, ClientTool> } }>;

function waitForDestination(find: () => HTMLElement | null): Promise<boolean> {
  if (find()) return Promise.resolve(true);
  return new Promise((resolve) => {
    const finish = (found: boolean) => {
      observer.disconnect();
      window.clearTimeout(timeout);
      resolve(found);
    };
    const observer = new MutationObserver(() => {
      if (find()) finish(true);
    });
    const timeout = window.setTimeout(() => finish(false), 8000);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-product"] });
  });
}

export default function LinaWidget({ agentId, sections, productSlugs }: {
  agentId: string;
  sections: string[];
  productSlugs: string[];
}) {
  const router = useRouter();
  const widget = useRef<HTMLElement>(null);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    const element = widget.current;
    if (!element) return;
    const allowedSections = new Set(sections);
    const allowedProducts = new Set(productSlugs);
    const registerTools = (event: Event) => {
      const { config } = (event as CallEvent).detail;
      config.clientTools = {
        ...config.clientTools,
        async navigate_catalog({ target }) {
          if (typeof target !== "string") return "No se encontró esa sección o producto.";

          let found = false;
          if (allowedProducts.has(target)) {
            if (location.pathname === "/" && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
              document.getElementById(target)?.scrollIntoView({ block: "nearest", behavior: "instant" });
            }
            const href = `/productos/${target}`;
            if (location.pathname !== href) router.push(href);
            found = await waitForDestination(() => {
              const detail = document.querySelector<HTMLElement>("[data-product]");
              return detail?.dataset.product === target ? detail : null;
            });
          } else if (allowedSections.has(target)) {
            if (location.pathname === "/") {
              const section = document.getElementById(target);
              if (section) {
                await navigateSection(section);
                found = true;
              }
            } else {
              router.push(`/#${target}`);
              found = await waitForDestination(() => location.pathname === "/" ? document.getElementById(target) : null);
            }
          }
          return found ? `Destino mostrado: ${target}` : "No se pudo mostrar ese destino.";
        },
      };
    };
    element.addEventListener("elevenlabs-convai:call", registerTools);
    setListening(true);
    return () => element.removeEventListener("elevenlabs-convai:call", registerTools);
  }, [productSlugs, router, sections]);

  return <>
    {createElement("elevenlabs-convai", { ref: widget, "agent-id": agentId })}
    {listening && <Script src="https://unpkg.com/@elevenlabs/convai-widget-embed" strategy="afterInteractive" />}
  </>;
}
