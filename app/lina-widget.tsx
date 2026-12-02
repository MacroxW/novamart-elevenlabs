"use client";

import Script from "next/script";
import { createElement, useEffect, useRef, useState } from "react";
import { navigateSection } from "./section-link";

type ClientTool = (params: { target?: unknown }) => Promise<string>;
type CallEvent = CustomEvent<{ config: { clientTools?: Record<string, ClientTool> } }>;

export default function LinaWidget({ agentId, destinations }: { agentId: string; destinations: string[] }) {
  const widget = useRef<HTMLElement>(null);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    const element = widget.current;
    if (!element) return;
    const allowed = new Set(destinations);
    const registerTools = (event: Event) => {
      const { config } = (event as CallEvent).detail;
      config.clientTools = {
        ...config.clientTools,
        async navigate_catalog({ target }) {
          const section = typeof target === "string" && allowed.has(target) && document.getElementById(target);
          if (!section) return "No se encontró esa sección o producto.";
          await navigateSection(section);
          return `Destino mostrado: ${target}`;
        },
      };
    };
    element.addEventListener("elevenlabs-convai:call", registerTools);
    setListening(true);
    return () => element.removeEventListener("elevenlabs-convai:call", registerTools);
  }, [destinations]);

  return <>
    {createElement("elevenlabs-convai", { ref: widget, "agent-id": agentId })}
    {listening && <Script src="https://unpkg.com/@elevenlabs/convai-widget-embed" strategy="afterInteractive" />}
  </>;
}
