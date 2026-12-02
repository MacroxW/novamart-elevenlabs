/// <reference types="react/experimental" />
"use client";

import { ViewTransition, type ReactNode } from "react";

export function ProductSharedElement({ slug, part, children }: {
  slug: string;
  part: "image" | "title";
  children: ReactNode;
}) {
  return (
    <ViewTransition name={`product-${part}-${slug}`} default="none" share="product-shared">
      {children}
    </ViewTransition>
  );
}
