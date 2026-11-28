import React, { useState } from "react";
import { showToast } from "../services/toast";

const ProductCard = ({ product, onQuickView, isStoreOpen = true }) => {
  const [isAdding, setIsAdding] = useState(false);

  const isExplicitlyUnavailable = product.isAvailable === false;
  const isOutOfStock = product.stockQuantity !== undefined && product.stockQuantity <= 0;
  const canOrder = isStoreOpen && !isExplicitlyUnavailable && !isOutOfStock;

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (!isStoreOpen) {
      showToast("Canteen is currently closed by shopkeeper!", "error");
      return;
    }
    if (isExplicitlyUnavailable) {
      showToast(`"${product.name}" is marked as unavailable by the canteen.`, "error");
      return;
    }
    if (isOutOfStock) {
      showToast("This item is currently out of stock!", "error");
      return;
    }

    setIsAdding(true);
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existingIndex = cart.findIndex((item) => String(item.id) === String(product.id));

    if (existingIndex >= 0) {
      cart[existingIndex].quantity = (cart[existingIndex].quantity || 1) + 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cartUpdated"));
    showToast(`Added "${product.name}" to pre-order bag! 🛍️`, "success");

    setTimeout(() => setIsAdding(false), 300);
  };

  return (
    <div className={`canteen-food-card ${!canOrder ? "sold-out" : ""}`}>
      {/* Food Image with Badges */}
      <div className="cfc-image-wrap" onClick={() => onQuickView && onQuickView(product)}>
        <img
          src={product.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80"}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.target.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80";
          }}
        />
        <div className="cfc-top-badges">
          <span className="cfc-category-badge">{product.category || "Snacks"}</span>
          <span className="cfc-prep-badge">⏱️ {product.prepTimeMinutes || 5}m prep</span>
        </div>

        {!canOrder && (
          <div className="sold-out-overlay">
            {!isStoreOpen ? "Store Closed" : isExplicitlyUnavailable ? "Unavailable" : "Out of Stock"}
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="cfc-content">
        <h3 className="cfc-title" onClick={() => onQuickView && onQuickView(product)}>
          {product.name}
        </h3>
        <p className="cfc-description">{product.description}</p>

        <div className="cfc-footer">
          <div className="cfc-price-box">
            <span className="cfc-currency">₹</span>
            <span className="cfc-price">{product.price}</span>
            <span className="cfc-stock-info">
              {isExplicitlyUnavailable
                ? "Marked Unavailable"
                : isOutOfStock
                ? "0 in stock"
                : `${product.stockQuantity || 40} available`}
            </span>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={!canOrder || isAdding}
            className={`btn-canteen-add ${isAdding ? "adding" : ""}`}
          >
            {isAdding
              ? "Added!"
              : !isStoreOpen
              ? "Store Closed"
              : isExplicitlyUnavailable
              ? "Unavailable"
              : isOutOfStock
              ? "Out of Stock"
              : "+ Add"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
