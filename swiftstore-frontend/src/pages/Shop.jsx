
import React, { useEffect, useState } from "react";
import axios from "axios";
import ProductCard from "../components/ProductCard";
import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";

const Shop = () => {
  const [products, setProducts] = useState(null); 
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    axios
      .get("http://localhost:8080/api/products")
      .then((res) => setProducts(res.data || []))
      .catch((err) => {
        console.error("Error fetching products:", err);
        setProducts([]);
      });
  }, []);

  return (
    <ProtectedRoute>
      <Layout>
        <div className="shop-container">
          <h1>Shop Products</h1>

          {isAdmin && (
            <button
              className="add-product-btn"
              onClick={() => (window.location.href = "/admin")}
            >
              ➕ Add Product
            </button>
          )}

          <div className="product-grid">
            {products === null ? (
              <div className="loading">Loading products…</div>
            ) : products.length === 0 ? (
              <div className="no-products">No products found.</div>
            ) : (
              products.map((p) => <ProductCard key={p.id} product={p} />)
            )}
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
};

export default Shop;
