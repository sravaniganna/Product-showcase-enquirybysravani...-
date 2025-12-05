import React from "react";

export function ProductCard({ product, onClick }) {
  return (
    <article className="product-card" onClick={onClick} tabIndex={0}>
      <img
        src={product.image_url}
        alt={product.name}
        className="product-image"
        loading="lazy"
      />
      <div className="product-body">
        <h3 className="product-title">{product.name}</h3>
        <p className="product-category">{product.category}</p>
        <p className="product-desc">{product.short_desc}</p>
        <p className="product-price">₹{product.price.toLocaleString()}</p>
        <button type="button" className="link-button">
          View details
        </button>
      </div>
    </article>
  );
}