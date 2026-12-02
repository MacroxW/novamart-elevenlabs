"use client";

import type { AnchorHTMLAttributes } from "react";

export function navigateSection(target: HTMLElement): void | Promise<void> {
  const showTarget = () => {
    const hash = `#${target.id}`;
    if (location.hash !== hash) history.pushState(null, "", hash);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: "instant" });
  };

  if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return document.startViewTransition(showTarget).updateCallbackDone;
  }
  showTarget();
}

export function SectionLink({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...props} href={href} onClick={(event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = href?.startsWith("#") && document.getElementById(href.slice(1));
    if (!target) return;
    event.preventDefault();
    void navigateSection(target);
  }} />;
}
