import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import ProductForm from "../components/ProductForm";
import { useAuth } from "../context/AuthContext";
import { createProduct, getErrorMessage } from "../api";

function Collection({ products, categories, loading, reloadProducts }) {
  const [category, setCategory] = useState("All");
  const { user } = useAuth();
  const isAdmin = user && user.role === "admin";
  const [showForm, setShowForm] = useState(false);
  const [adminError, setAdminError] = useState("");

  // Admin only: add a new perfume (POST /api/products)
  async function handleAdd(formData) {
    try {
      setAdminError("");
      await createProduct(formData);
      await reloadProducts();
      setShowForm(false);
      return true;
    } catch (err) {
      setAdminError(getErrorMessage(err, "Could not add the perfume."));
      return false;
    }
  }

  useEffect(() => {
    document.title = "Blue Eva | Collection";
  }, []);

  
  const visible = [];
  for (let i = 0; i < products.length; i++) {
    if (category === "All" || products[i].category === category) {
      visible.push(products[i]);
    }
  }

  return (
    <div className="wrap">
      <div className="pagehead">
        <span className="eyebrow">Collection</span>
        <h1>All fragrances</h1>
        <p>Filter by who it's for, then open any bottle to see its notes.</p>
      </div>

      {/* RBAC: only an admin sees this button */}
      {isAdmin && (
        <div className="admin-bar">
          <button className="btn small" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Close form" : "+ Add a perfume"}
          </button>
        </div>
      )}
      {isAdmin && showForm && (
        <>
          {adminError && <div className="error-banner">{adminError}</div>}
          <ProductForm onSaveProduct={handleAdd} editingProduct={null} onCancelEdit={() => setShowForm(false)} />
        </>
      )}

      <div className="chips" role="group" >
        {categories.map((name) => (
          <button
            key={name}
            className="chip"
            aria-pressed={category === name}
            onClick={() => setCategory(name)}
          >
            {name}
          </button>
        ))}
      </div>

      {loading && <p className="status">Loading perfumes...</p>}
      <div className="grid">
        {visible.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

export default Collection;
