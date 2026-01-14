import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/AdminPanel.css";
import ProtectedRoute from "../components/ProtectedRoute";
import Layout from "../components/Layout";

const AdminPanel = () => {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    name: "",
    price: "",
    description: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");

  const [editMode, setEditMode] = useState(false);
  const [editProductId, setEditProductId] = useState(null);

  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  if (!user || user.role !== "ADMIN") {
    return (
      <h2 style={{ textAlign: "center", color: "red", marginTop: "100px" }}>
        Access Denied — Admins Only 🚫
      </h2>
    );
  }

  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/products");
      setProducts(res.data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      let imageUrl = "";

      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);

        const uploadRes = await axios.post(
          "http://localhost:8080/api/products/upload",
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );

        imageUrl = uploadRes.data.imageUrl;
      }

      const newProduct = { ...form, imageUrl };
      await axios.post("http://localhost:8080/api/products/add", newProduct, {
        headers: { Authorization: `Bearer ${token}` },
      });

      alert("✅ Product added successfully!");
      setForm({ name: "", price: "", description: "" });
      setImageFile(null);
      setPreview("");
      fetchProducts();
    } catch (error) {
      console.error("Error adding product:", error);
      alert("Failed to add product.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure?")) {
      try {
        await axios.delete(`http://localhost:8080/api/products/delete/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        alert("🗑️ Deleted!");
        fetchProducts();
      } catch (error) {
        console.error("Delete error:", error);
      }
    }
  };

  const startEdit = (product) => {
    setEditMode(true);
    setEditProductId(product.id);
    setForm({
      name: product.name,
      price: product.price,
      description: product.description,
    });
    setPreview(product.imageUrl);
    setImageFile(null);
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      let imageUrl = preview;

      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);

        const uploadRes = await axios.post(
          "http://localhost:8080/api/products/upload",
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );

        imageUrl = uploadRes.data.imageUrl;
      }

      const updatedProduct = { ...form, imageUrl };

      await axios.put(
        `http://localhost:8080/api/products/update/${editProductId}`,
        updatedProduct,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      alert("✅ Updated successfully!");
      setEditMode(false);
      setEditProductId(null);
      fetchProducts();
    } catch (error) {
      console.error("Update error:", error);
      alert("Failed to update");
    }
  };

  return (
    <ProtectedRoute>
      <Layout>
        <div className="admin-container">
          <h1 className="admin-title">Add New Products</h1>

          {!editMode && (
            <form className="product-form" onSubmit={handleAddProduct}>
              <h2>Add New Product</h2>

              <input type="text" name="name" placeholder="Product name" value={form.name} onChange={handleChange} required />

              <input type="number" name="price" placeholder="Price" value={form.price} onChange={handleChange} required />

              <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} required />

              <input type="file" accept="image/*" onChange={handleImageChange} />

              {preview && <img src={preview} alt="preview" className="preview-img" />}

              <button type="submit" className="btn-add">Add Product</button>
            </form>
          )}

          {editMode && (
            <form className="product-form" onSubmit={handleUpdateProduct}>
              <h2>Edit Product</h2>

              <input type="text" name="name" value={form.name} onChange={handleChange} required />

              <input type="number" name="price" value={form.price} onChange={handleChange} required />

              <textarea name="description" value={form.description} onChange={handleChange} required />

              <input type="file" accept="image/*" onChange={handleImageChange} />

              {preview && <img src={preview} className="preview-img" alt="" />}

              <button className="btn-add">Update Product</button>
              <button className="btn-cancel" onClick={() => setEditMode(false)}>Cancel</button>
            </form>
          )}

          <div className="product-list">
            <h2>Product Inventory</h2>

            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Description</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {products.length > 0 ? (
                  products.map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td><img src={p.imageUrl} alt={p.name} /></td>
                      <td>{p.name}</td>
                      <td>₹{p.price}</td>
                      <td>{p.description}</td>
                      <td>
                        <button className="btn-edit" onClick={() => startEdit(p)}>Edit</button>
                        <button className="btn-delete" onClick={() => handleDelete(p.id)}>Delete</button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="6">No products available.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
};

export default AdminPanel;
