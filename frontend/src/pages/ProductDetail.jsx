import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import ProductForm from "../components/ProductForm";
import { useAuth } from "../context/AuthContext";
import { imageUrl, updateProduct, deleteProduct, getErrorMessage } from "../api";


function ProductDetail({ products, loading, reloadProducts }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user && user.role === "admin";
  const [editing, setEditing] = useState(false);
  const [adminError, setAdminError] = useState("");

  // Admin only: update this perfume (PUT /api/products/:id)
  async function handleUpdate(formData) {
    try {
      setAdminError("");
      await updateProduct(id, formData);
      await reloadProducts();
      setEditing(false);
      return true;
    } catch (err) {
      setAdminError(getErrorMessage(err, "Could not update the perfume."));
      return false;
    }
  }

  // Admin only: delete this perfume (DELETE /api/products/:id)
  async function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this perfume?")) {
      return;
    }
    try {
      setAdminError("");
      await deleteProduct(id);
      await reloadProducts();
      navigate("/collection");
    } catch (err) {
      setAdminError(getErrorMessage(err, "Could not delete the perfume."));
    }
  }

 
  let product = null;
  for (let i = 0; i < products.length; i++) {
    if (products[i].id === Number(id)) {
      product = products[i];
    }
  }

  const [size, setSize] = useState(50);

  useEffect(() => {
    document.title = product ? `Blue Eva | ${product.name}` : "Blue Eva";
   
    setSize(50);
  }, [product]);

  // wait for the perfumes to arrive from the backend before saying "not found"
  if (!product && loading) {
    return <p className="status wrap">Loading...</p>;
  }

  if (!product) {
    return (
      <div className="wrap pagehead">
        <h1>Perfume not found</h1>
        <p><Link to="/collection">Back to the collection</Link></p>
      </div>
    );
  }

 
  const price = size === 100 ? product.price100 : product.price50;

  const related = [];
  for (let i = 0; i < products.length; i++) {
    if (products[i].id !== product.id && related.length < 4) {
      related.push(products[i]);
    }
  }

  return (
    <div className="wrap">
      <div className="crumb">
        <Link to="/">Home</Link> / <Link to="/collection">Collection</Link> / {product.name}
      </div>

      <div className="detail">
        <div className="stage">
          <img src={imageUrl(product.image)} alt={`${product.name} eau de parfum`} />
        </div>

        <div>
          <span className="eyebrow">{product.category} · Eau de parfum</span>
          <h1>{product.name}</h1>
          <div className="price big-price">${price}</div>
          <p className="desc">{product.description}</p>

          <div className="opt">
            <span className="lbl">Size</span>
            <div className="sizes">
              {[50, 100].map((ml) => (
                <button
                  key={ml}
                  className="size"
                  aria-pressed={size === ml}
                  onClick={() => setSize(ml)}
                >
                  {ml} ml
                </button>
              ))}
            </div>
          </div>

          {/* RBAC: only an admin sees these buttons */}
          {isAdmin && (
            <div className="admin-bar">
              <button className="btn ghost small" onClick={() => setEditing(!editing)}>
                {editing ? "Cancel edit" : "Edit"}
              </button>
              <button className="btn ghost small danger" onClick={handleDelete}>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {isAdmin && editing && (
        <>
          {adminError && <div className="error-banner">{adminError}</div>}
          <ProductForm onSaveProduct={handleUpdate} editingProduct={product} onCancelEdit={() => setEditing(false)} />
        </>
      )}
      {isAdmin && !editing && adminError && <div className="error-banner">{adminError}</div>}

      <section>
        <div className="head">
          <h2>You may also like</h2>
        </div>
        <div className="grid">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default ProductDetail;
