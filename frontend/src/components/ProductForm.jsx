// ProductForm.jsx - one form used for BOTH adding and editing a perfume.
import { useEffect, useState } from "react";

function ProductForm({ onSaveProduct, editingProduct, onCancelEdit }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Unisex");
  const [price50, setPrice50] = useState("");
  const [price100, setPrice100] = useState("");
  const [image, setImage] = useState("mer-claire.jpg");
  const [topNotes, setTopNotes] = useState("");
  const [heartNotes, setHeartNotes] = useState("");
  const [baseNotes, setBaseNotes] = useState("");
  const [description, setDescription] = useState("");

  // When the admin clicks "Edit", fill the form with that perfume.
  // When editingProduct becomes null again, empty the form.
  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name);
      setCategory(editingProduct.category);
      setPrice50(editingProduct.price50);
      setPrice100(editingProduct.price100);
      setImage(editingProduct.image);
      setTopNotes(editingProduct.top_notes || "");
      setHeartNotes(editingProduct.heart_notes || "");
      setBaseNotes(editingProduct.base_notes || "");
      setDescription(editingProduct.description || "");
    } else {
      resetForm();
    }
  }, [editingProduct]);

  function resetForm() {
    setName("");
    setCategory("Unisex");
    setPrice50("");
    setPrice100("");
    setImage("mer-claire.jpg");
    setTopNotes("");
    setHeartNotes("");
    setBaseNotes("");
    setDescription("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const saved = await onSaveProduct({
      name,
      category,
      price50,
      price100,
      image,
      top_notes: topNotes,
      heart_notes: heartNotes,
      base_notes: baseNotes,
      description
    });
    if (saved) {
      resetForm();
    }
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <h2>{editingProduct ? `Edit perfume #${editingProduct.id}` : "Add a new perfume"}</h2>

      <div className="two">
        <div className="field">
          <label htmlFor="pn">Name</label>
          <input id="pn" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="pc">Category</label>
          <select id="pc" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="For Her">For Her</option>
            <option value="For Him">For Him</option>
            <option value="Unisex">Unisex</option>
          </select>
        </div>
      </div>

      <div className="two">
        <div className="field">
          <label htmlFor="p5">Price 50 ml ($)</label>
          <input id="p5" type="number" min="1" step="1" value={price50} onChange={(e) => setPrice50(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="p1">Price 100 ml ($)</label>
          <input id="p1" type="number" min="1" step="1" value={price100} onChange={(e) => setPrice100(e.target.value)} required />
        </div>
      </div>

      <div className="field">
        <label htmlFor="pi">Image file (inside frontend/src/assets)</label>
        <input id="pi" list="image-files" value={image} onChange={(e) => setImage(e.target.value)} required />
        <datalist id="image-files">
          <option value="mer-claire.jpg" />
          <option value="nuit-indigo.jpg" />
          <option value="fleur-de-ciel.jpg" />
          <option value="oud-saphir.jpg" />
          <option value="brume-blanche.jpg" />
          <option value="cedre-bleu.jpg" />
          <option value="azur-dore.jpg" />
          <option value="minuit-poudre.jpg" />
        </datalist>
      </div>

      <div className="two">
        <div className="field">
          <label htmlFor="pt">Top notes</label>
          <input id="pt" value={topNotes} onChange={(e) => setTopNotes(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="ph">Heart notes</label>
          <input id="ph" value={heartNotes} onChange={(e) => setHeartNotes(e.target.value)} />
        </div>
      </div>

      <div className="field">
        <label htmlFor="pb">Base notes</label>
        <input id="pb" value={baseNotes} onChange={(e) => setBaseNotes(e.target.value)} />
      </div>

      <div className="field">
        <label htmlFor="pd">Description</label>
        <textarea id="pd" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>

      <div className="form-actions">
        <button className="btn" type="submit">
          {editingProduct ? "Update perfume" : "Add perfume"}
        </button>
        {editingProduct && (
          <button className="btn ghost" type="button" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default ProductForm;
