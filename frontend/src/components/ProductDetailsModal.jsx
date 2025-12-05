import React from "react";

export function ProductDetailsModal({ product, onClose, onEnquire }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <header className="modal-header">
          <h2>{product.name}</h2>
          <button className="close-button" onClick={onClose} aria-label="Close details">
            ×
          </button>
        </header>
        <div className="modal-body">
          <img
            src={product.image_url}
            alt={product.name}
            className="modal-image"
          />
          <div className="modal-content">
            <p className="product-category">{product.category}</p>
            <p className="product-price">₹{product.price.toLocaleString()}</p>
            <p>{product.long_desc}</p>
          </div>
        </div>
        <footer className="modal-footer">
          <button onClick={onEnquire}>Enquire</button>
        </footer>
      </div>
    </div>
  );
}