import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";
import { showToast } from "../services/toast";
import "../styles/Shop.css";

const canteenCategories = [
  "All",
  "Snacks",
  "Beverages",
  "Instant Noodles",
  "Bakery",
  "Meals",
  "Other Items",
];

const fallbackFoodMenu = [
  {
    id: 1,
    name: "Crispy Masala Samosa (2 pcs)",
    price: 30,
    category: "Snacks",
    prepTimeMinutes: 3,
    stockQuantity: 60,
    isAvailable: true,
    description: "Hot fried potato & peas samosa served with mint & tamarind chutney.",
    imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500&q=80",
  },
  {
    id: 2,
    name: "Veg Paneer Kathi Roll",
    price: 70,
    category: "Snacks",
    prepTimeMinutes: 5,
    stockQuantity: 40,
    isAvailable: true,
    description: "Spiced cottage cheese, crunchy onions, and capsicum wrapped in a fresh paratha.",
    imageUrl: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=500&q=80",
  },
  {
    id: 3,
    name: "Classic Cheese Maggi",
    price: 45,
    category: "Instant Noodles",
    prepTimeMinutes: 4,
    stockQuantity: 50,
    isAvailable: true,
    description: "Double tastemaker masala noodles topped with melted processed cheddar.",
    imageUrl: "https://images.unsplash.com/photo-1612927601601-6638404737ce?w=500&q=80",
  },
  {
    id: 4,
    name: "Peri-Peri Veg Puff",
    price: 25,
    category: "Bakery",
    prepTimeMinutes: 2,
    stockQuantity: 45,
    isAvailable: true,
    description: "Flaky multi-layered pastry filled with spicy seasoned vegetable medley.",
    imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&q=80",
  },
  {
    id: 5,
    name: "Thick Frothy Cold Coffee",
    price: 40,
    category: "Beverages",
    prepTimeMinutes: 2,
    stockQuantity: 50,
    isAvailable: true,
    description: "Chilled milk, rich espresso blend and cocoa powder whipped to perfection.",
    imageUrl: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=500&q=80",
  },
  {
    id: 6,
    name: "Cutting Masala Chai",
    price: 15,
    category: "Beverages",
    prepTimeMinutes: 2,
    stockQuantity: 80,
    isAvailable: true,
    description: "Fresh brewed Assam tea infused with crushed ginger, cardamom, and cloves.",
    imageUrl: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=500&q=80",
  },
  {
    id: 7,
    name: "Mini Deluxe Thali",
    price: 110,
    category: "Meals",
    prepTimeMinutes: 6,
    stockQuantity: 35,
    isAvailable: true,
    description: "2 Roti, Paneer Butter Masala, Dal Tadka, Jeera Rice, and Gulab Jamun.",
    imageUrl: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&q=80",
  },
  {
    id: 8,
    name: "Double Choco Brownie",
    price: 50,
    category: "Bakery",
    prepTimeMinutes: 1,
    stockQuantity: 30,
    isAvailable: true,
    description: "Warm fudgy dark chocolate brownie with chocolate drizzle.",
    imageUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&q=80",
  },
];

const Shop = () => {
  const [products, setProducts] = useState(fallbackFoodMenu);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [modalQty, setModalQty] = useState(1);
  const [storeStatus, setStoreStatus] = useState({ isOpen: true, message: "" });

  const [searchParams] = useSearchParams();

  const fetchStoreStatus = () => {
    axios
      .get("http://localhost:8080/api/store/status")
      .then((res) => {
        if (res.data) setStoreStatus(res.data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    const catParam = searchParams.get("category");
    if (catParam) setSelectedCategory(catParam);

    axios
      .get("http://localhost:8080/api/products")
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setProducts(res.data);
        }
      })
      .catch(() => {});

    fetchStoreStatus();
    const interval = setInterval(fetchStoreStatus, 10000);
    return () => clearInterval(interval);
  }, [searchParams]);

  // Filtering & Sorting
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const matchesCategory =
          selectedCategory === "All" ||
          p.category?.toLowerCase() === selectedCategory.toLowerCase();

        const matchesSearch =
          p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.description?.toLowerCase().includes(searchTerm.toLowerCase());

        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === "price-low") return a.price - b.price;
        if (sortBy === "price-high") return b.price - a.price;
        if (sortBy === "prep-time") return (a.prepTimeMinutes || 5) - (b.prepTimeMinutes || 5);
        return 0;
      });
  }, [products, selectedCategory, searchTerm, sortBy]);

  const handleModalAdd = () => {
    if (!quickViewProduct) return;
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existingIndex = cart.findIndex((item) => String(item.id) === String(quickViewProduct.id));

    if (existingIndex >= 0) {
      cart[existingIndex].quantity = (cart[existingIndex].quantity || 1) + modalQty;
    } else {
      cart.push({ ...quickViewProduct, quantity: modalQty });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cartUpdated"));
    showToast(`Added ${modalQty}x "${quickViewProduct.name}" to pre-order bag! 🛍️`, "success");
    setQuickViewProduct(null);
    setModalQty(1);
  };

  return (
    <ProtectedRoute>
      <Layout>
        <div className="shop-page-wrapper">
          {/* Header */}
          <div className="shop-header">
            <div>
              <span className="shop-pretitle">CAMPUS PRE-ORDER MENU</span>
              <h1 className="shop-title">Canteen Food & Refreshments</h1>
            </div>
            <div className="break-reminder-badge">
              <span>⏰ Prepared fresh for 10:50 AM & 1:00 PM breaks</span>
            </div>
          </div>

          {/* Store Closed Alert Banner */}
          {!storeStatus.isOpen && (
            <div className="store-closed-banner">
              <span className="scb-icon">🔴</span>
              <div className="scb-text">
                <strong>Canteen Store is Currently CLOSED for Pre-Orders</strong>
                <p>
                  {storeStatus.message ||
                    "The shopkeeper has temporarily paused incoming orders. You may browse the menu, but pre-ordering is disabled until the canteen reopens."}
                </p>
              </div>
            </div>
          )}

          {/* Controls Bar */}
          <div className="canteen-filter-bar">
            {/* Search */}
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search snacks, cold coffee, maggi, thali..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button onClick={() => setSearchTerm("")} className="clear-search-btn">
                  ✕
                </button>
              )}
            </div>

            {/* Sort */}
            <div className="sort-dropdown-wrap">
              <span className="sort-label">Sort:</span>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="featured">Recommended</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="prep-time">Prep Time: Fastest</option>
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="category-pills-row">
            {canteenCategories.map((cat) => (
              <button
                key={cat}
                className={`category-pill ${selectedCategory === cat ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Food Grid */}
          <div className="shop-results-info">
            <span>Showing {filteredProducts.length} items</span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="empty-shop-state">
              <span className="empty-icon">🍽️</span>
              <h3>No food items found</h3>
              <p>Try searching for another snack or reset your category filter.</p>
              <button onClick={() => { setSearchTerm(""); setSelectedCategory("All"); }} className="btn-reset-filters">
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="canteen-food-grid">
              {filteredProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  isStoreOpen={storeStatus.isOpen}
                  onQuickView={(prod) => {
                    setQuickViewProduct(prod);
                    setModalQty(1);
                  }}
                />
              ))}
            </div>
          )}

          {/* Quick View Modal */}
          {quickViewProduct && (
            <div className="modal-overlay" onClick={() => setQuickViewProduct(null)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close-btn" onClick={() => setQuickViewProduct(null)}>
                  ✕
                </button>

                <div className="modal-grid">
                  <div className="modal-img-col">
                    <img src={quickViewProduct.imageUrl} alt={quickViewProduct.name} />
                  </div>

                  <div className="modal-details-col">
                    <span className="modal-cat-tag">{quickViewProduct.category || "Snacks"}</span>
                    <h2>{quickViewProduct.name}</h2>
                    <p className="modal-desc">{quickViewProduct.description}</p>

                    <div className="modal-meta-row">
                      <span className="modal-price">₹{quickViewProduct.price}</span>
                      <span className="modal-prep">⏱️ {quickViewProduct.prepTimeMinutes || 5} mins prep</span>
                    </div>

                    <div className="modal-qty-control">
                      <span className="qty-label">Quantity:</span>
                      <div className="stepper-box">
                        <button onClick={() => setModalQty((q) => Math.max(1, q - 1))}>-</button>
                        <span>{modalQty}</span>
                        <button onClick={() => setModalQty((q) => q + 1)}>+</button>
                      </div>
                    </div>

                    <button
                      onClick={handleModalAdd}
                      disabled={!storeStatus.isOpen || quickViewProduct.isAvailable === false}
                      className="btn-primary-action modal-add-btn"
                    >
                      {!storeStatus.isOpen
                        ? "Store Closed — Pre-Orders Paused"
                        : quickViewProduct.isAvailable === false
                        ? "Item Sold Out"
                        : `Add to Pre-Order Bag • ₹${quickViewProduct.price * modalQty}`}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
};

export default Shop;
