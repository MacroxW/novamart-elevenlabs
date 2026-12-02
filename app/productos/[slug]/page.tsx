import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { productsBySlug } from "../../demo-data";
import { ProductSharedElement } from "../../product-shared-element";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [...productsBySlug.keys()].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = productsBySlug.get((await params).slug);
  if (!product) notFound();
  return { title: `${product.name} · NovaMart`, description: product.description };
}

export default async function ProductPage({ params }: Props) {
  const product = productsBySlug.get((await params).slug);
  if (!product) notFound();

  return <main className="wrap product-detail" data-product={product.image} aria-labelledby="product-title">
    <nav className="product-breadcrumb" aria-label="Ruta de navegación">
      <Link href={`/#${product.image}`}>← Catálogo</Link>
      <span aria-hidden="true">/</span>
      <Link href={`/#${product.categoryId}`}>{product.category}</Link>
    </nav>
    <article className="product-detail-grid">
      <ProductSharedElement slug={product.image} part="image">
        <div className="product-image detail-image">
          <Image src={`/products/${product.image}.webp`} alt={product.alt} fill unoptimized loading="eager" />
        </div>
      </ProductSharedElement>
      <div className="detail-copy">
        <p className="detail-category">{product.category}</p>
        <ProductSharedElement slug={product.image} part="title">
          <h1 id="product-title">{product.name}</h1>
        </ProductSharedElement>
        <p className="detail-description">{product.description}</p>
        <p className="detail-price">USD {product.price}</p>
        <p className="detail-note">Precio de referencia. Consultá a Lina si tenés dudas sobre el producto.</p>
        <h2>Características</h2>
        <ul className="detail-features">
          {product.features.map((feature) => <li key={feature}>{feature}</li>)}
        </ul>
      </div>
    </article>
  </main>;
}
