import React, { useState } from "react";
import axios from "axios";
import { API } from "../../App";
import { ArrowLeft, Upload, Package, PlusCircle, Sparkles } from "lucide-react";

const CATS = ["offer", "New Stock", "Promotion Code", "Trending"];

export default function CarouselUpdater({ go, toast }) {
  const [product_description, setProduct_description] = useState("");
  const [product_cost, setProduct_cost] = useState(""); // Fixed missing state
  const [category, setCategory] = useState("");
  const [product_photo, setProduct_photo] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProduct_photo(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading("Updating carousel...");
    setError("");
    setSuccess("");
    try {
      const data = new FormData();
      data.append("product_description", product_description);
      data.append("product_cost", product_cost);
      data.append("category", category);
      data.append("product_photo", product_photo);
      
      const r = await axios.post(`${API}/upload_image`, data);
      setSuccess(r.data.message || "Carousel updated!");
      // Reset form
      setProduct_description(""); setProduct_cost(""); setCategory(""); setProduct_photo(null); setPreview(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading("");
    }
  };

  return (
    <div className="fade-in" style={{ padding: '20px' }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
        <button className="btn btn-ghost btn-sm" onClick={() => go("seller-dashboard")}><ArrowLeft size={14} /> Back</button>
        <h2 className="page-title" style={{ margin: 0 }}>Add New <span>Carousel Item</span></h2>
      </div>

      <div className="split-layout col-md-6" style={{ gap: 30 }}>
        {/* LEFT: FORM SECTION */}
        <div className="card glass-card">
          <form onSubmit={submit}>
            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}
            
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-control" placeholder="What's special about this?" value={product_description} onChange={e => setProduct_description(e.target.value)} required />
            </div>

            <div className="form-row" style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Category</label>
                <select className="form-control" value={category} onChange={e => setCategory(e.target.value)} required>
                  <option value="">Select</option>
                  {CATS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Amount/Cost (Optional)</label>
                <input className="form-control" type="text" placeholder="e.g. KSh 500" value={product_cost} onChange={e => setProduct_cost(e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Product Photo</label>
              <label className="upload-zone">
                <Upload size={24} />
                <span>{product_photo ? product_photo.name : "Select High-Res Image"}</span>
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhoto} required />
              </label>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={!!loading}>
              {loading ? "Processing..." : <><PlusCircle size={15} /> Add to Highlights</>}
            </button>
          </form>
        </div>

        {/* RIGHT: LIVE PREVIEW SECTION */}
        <div className="preview-pane">
          <div className="preview-label"><Sparkles size={12} /> Live Preview</div>
          <div className="carousel-card preview-card">
            {preview ? (
              <img src={preview} alt="preview" className="card-image-full" />
            ) : (
              <div className="image-placeholder"><Package size={40} strokeWidth={1} /></div>
            )}
            <div className="card-overlay">
              <span className="card-badge">{category || "Category"}</span>
              <h3>{product_description || "Headline Title"}</h3>
              {product_cost && <div className="card-stat">{product_cost}</div>}
              <p className="card-description">This is how your highlight will appear on the homepage carousel.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
