import React, { useState } from "react";
import "../styles/Shop.css";

const placeholder =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect fill='#f3f3f3' width='100%' height='100%'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='#999' font-family='Arial' font-size='20'>No Image</text></svg>`
  );

const ProductCard = ({ product }) => {
  const [imgSrc, setImgSrc] = useState(
    product?.imageUrl
      ? product.imageUrl.startsWith("http")
        ? product.imageUrl
        : 
          `http://localhost:8080${product.imageUrl.startsWith("/") ? "" : "/"}${product.imageUrl}`
      : placeholder
  );

  const handleAddToCart = () => {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.push(product);
    localStorage.setItem("cart", JSON.stringify(cart));
    alert(`${product.name} added to cart!`);
  };

  return (
    <div className="product-card">
      <div className="product-image-wrap">
        <img
          src={imgSrc}
          alt={product.name}
          onError={() => setImgSrc(placeholder)}
        />
      </div>

      <h3>{product.name}</h3>
      <p className="desc">{product.description}</p>
      <p className="price">₹{product.price}</p>

      <button onClick={handleAddToCart}>Add to Cart</button>
    </div>
  );
};

export default ProductCard;
