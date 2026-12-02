"use client";

import type { AnchorHTMLAttributes } from "react";
import Link from "next/link";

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

export function SectionLink({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: `/#${string}` }) {
  return <Link {...props} href={href} onNavigate={(event) => {
    if (location.pathname !== "/") return;
    const target = document.getElementById(href.slice(2));
    if (!target) return;
    event.preventDefault();
    void navigateSection(target);
  }} />;
}
