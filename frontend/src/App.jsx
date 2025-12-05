import React, { useEffect, useState } from "react";
import { ProductList } from "./components/ProductList.jsx";
import { ProductDetailsModal } from "./components/ProductDetailsModal.jsx";
import { EnquiryForm } from "./components/EnquiryForm.jsx";
import { api } from "./api.js";

export default function App() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 8, totalPages: 1, total: 0 });
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showEnquiry, setShowEnquiry] = useState(false);
  const [categories, setCategories] = useState([]);

  const fetchProducts = async (page = 1, searchTerm = search, categoryFilter = category) => {
    try {
      setLoading(true);
      const res = await api.getProducts({ page, search: searchTerm, category: categoryFilter });
      setProducts(res.data);
      setPagination(res.pagination);
      const cats = Array.from(new Set(res.data.map((p) => p.category))).sort();
      setCategories((prev) => Array.from(new Set([...prev, ...cats])));
    } catch (err) {
      console.error(err);
      alert("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(1);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts(1, search, category);
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    fetchProducts(newPage);
  };

  const handleProductClick = async (product) => {
    try {
      const full = await api.getProduct(product.id);
      setSelectedProduct(full);
    } catch (err) {
      console.error(err);
      alert("Failed to load product details");
    }
  };

  const handleEnquireClick = () => {
    setShowEnquiry(true);
  };

  const handleEnquirySubmitted = () => {
    setShowEnquiry(false);
    alert("Enquiry submitted successfully!");
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Product Showcase &amp; Enquiry</h1>
        <p className="subtitle">Browse products and send an enquiry in one click.</p>
      </header>

      <main className="container">
        <section className="filters">
          <form className="filters-form" onSubmit={handleSearchSubmit}>
            <input
              type="text"
              placeholder="Search by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search products by name"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter products by category"
            >
              <option value="">All categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <button type="submit">Apply</button>
          </form>
        </section>

        <section>
          {loading ? (
            <p>Loading products...</p>
          ) : (
            <ProductList products={products} onProductClick={handleProductClick} />
          )}

          <div className="pagination">
            <button
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
            >
              Previous
            </button>
            <span>
              Page {pagination.page} of {pagination.totalPages || 1}
            </span>
            <button
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
            >
              Next
            </button>
          </div>
        </section>
      </main>

      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onEnquire={handleEnquireClick}
        />
      )}

      {showEnquiry && selectedProduct && (
        <EnquiryForm
          product={selectedProduct}
          onClose={() => setShowEnquiry(false)}
          onSubmitted={handleEnquirySubmitted}
        />
      )}

      <footer className="footer">
        <p>&copy; {new Date().getFullYear()} Product Showcase &amp; Enquiry</p>
      </footer>
    </div>
  );
}