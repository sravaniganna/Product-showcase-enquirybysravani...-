import React from "react";
import { ProductCard } from "./ProductCard.jsx";

export function ProductList({ products, onProductClick }) {
  if (!products.length) {
    return <p>No products found.</p>;
  }
  return (
    <div className="product-grid" aria-label="Product list">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} onClick={() => onProductClick(p)} />
      ))}
    </div>
  );
}