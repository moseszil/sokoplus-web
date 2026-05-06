import React, { useState, useEffect } from "react"
import axios from "axios"
import { API, BASE_URL } from "../../App"
import { Search, PlusCircle, Package, Pencil, Trash2, Upload, X } from "lucide-react"

const CATS = ["Vegetables","Fruits","Grains","Meat","Dairy","Flowers"]

export default function ManageProducts({ toast }) {
  const [products,            setProducts]            = useState([])
  const [search,              setSearch]              = useState("")
  const [loading,             setLoading]             = useState("")
  const [error,               setError]               = useState("")
  const [showModal,           setShowModal]           = useState(false)
  const [editing,             setEditing]             = useState(null)
  const [product_name,        setProduct_name]        = useState("")
  const [product_description, setProduct_description] = useState("")
  const [product_cost,        setProduct_cost]        = useState("")
  const [category,            setCategory]            = useState("")
  const [product_photo,       setProduct_photo]       = useState(null)
  const [preview,             setPreview]             = useState(null)
  const [saving,              setSaving]              = useState("")

  useEffect(() => { loadProducts() }, [])
  const loadProducts = async () => {
    setLoading("Loading...")
    try { const r = await axios.get(`${API}/get_products`); setProducts(r.data); setLoading("") }
    catch (err) { setLoading(""); setError(err.message) }
  }
  const openAdd = () => {
    setEditing(null); setProduct_name(""); setProduct_description(""); setProduct_cost(""); setCategory(""); setProduct_photo(null); setPreview(null); setShowModal(true)
  }
  const openEdit = (p) => {
    setEditing(p); setProduct_name(p.product_name); setProduct_description(p.product_description||""); setProduct_cost(p.product_cost); setCategory(p.category||""); setProduct_photo(null)
    setPreview(p.product_photo ? `${BASE_URL}/static/images/${p.product_photo}` : null); setShowModal(true)
  }
  const handlePhoto = (e) => { const f=e.target.files[0]; setProduct_photo(f); setPreview(URL.createObjectURL(f)) }
  const save = async (e) => {
    e.preventDefault(); setSaving("Saving...")
    try {
      const data = new FormData()
      data.append("product_name", product_name); data.append("product_description", product_description)
      data.append("product_cost", product_cost); data.append("category", category)
      if (product_photo) data.append("product_photo", product_photo)
      if (editing) { data.append("product_id", editing.id); await axios.post(`${API}/update_product`, data); toast("Product updated!") }
      else { await axios.post(`${API}/add_product`, data); toast("Product added!") }
      setSaving(""); setShowModal(false); loadProducts()
    } catch (err) { setSaving(""); toast("Error: " + err.message) }
  }
  const remove = async (product_id) => {
    if (!confirm("Delete this product?")) return
    try { const data = new FormData(); data.append("product_id", product_id); await axios.post(`${API}/delete_product`, data); toast("Deleted"); loadProducts() }
    catch (err) { toast("Error: " + err.message) }
  }

  const filtered = products.filter(p => p.product_name?.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="fade-in">
      <div className="topbar">
        <h2 className="page-title" style={{ margin:0 }}>Manage <span>Products</span></h2>
        <div style={{ display:"flex", gap:10 }}>
          <div className="search-box"><Search size={15} color="#6c757d"/><input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}/></div>
          <button className="btn btn-primary" onClick={openAdd}><PlusCircle size={15}/> Add Product</button>
        </div>
      </div>
      {error   && <div className="alert alert-error">{error}</div>}
      {loading && <div className="alert alert-loading">{loading}</div>}
      <div className="grid-auto">
        {filtered.map(p => (
          <div key={p.id} className="product-card">
            <div className="product-card-img">
              {p.product_photo ? <img src={`${BASE_URL}/static/images/${p.product_photo}`} alt={p.product_name} onError={e => { e.target.style.display="none"; e.target.nextSibling.style.display="flex" }}/> : null}
              <span style={{ display:p.product_photo?"none":"flex", alignItems:"center", justifyContent:"center", width:"100%", height:"100%" }}><Package size={48} strokeWidth={1} color="#a0aec0"/></span>
            </div>
            <div className="product-card-body">
              <div className="product-card-name">{p.product_name}</div>
              <div className="product-card-desc">{p.product_description}</div>
              <div className="product-card-price" style={{ marginBottom:10 }}>KES {parseFloat(p.product_cost||0).toLocaleString()}</div>
              <div style={{ display:"flex", gap:8 }}>
                <button className="btn btn-ghost btn-sm" style={{ flex:1, justifyContent:"center" }} onClick={() => openEdit(p)}><Pencil size={13}/> Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => remove(p.id)}><Trash2 size={13}/></button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editing ? "Edit Product" : "Add New Product"}</div>
              <button className="modal-close" onClick={() => setShowModal(false)}><X size={18}/></button>
            </div>
            <form onSubmit={save}>
              {saving && <div className="alert alert-loading">{saving}</div>}
              <div className="form-row">
                <div className="form-group"><label className="form-label">Product Name</label><input type="text" className="form-control" value={product_name} onChange={e => setProduct_name(e.target.value)} placeholder="Fresh Tomatoes"/></div>
                <div className="form-group"><label className="form-label">Price (KES)</label><input type="number" className="form-control" value={product_cost} onChange={e => setProduct_cost(e.target.value)} placeholder="150"/></div>
              </div>
              <div className="form-group"><label className="form-label">Description</label><textarea className="form-control" value={product_description} onChange={e => setProduct_description(e.target.value)}/></div>
              <div className="form-group"><label className="form-label">Category</label>
                <select className="form-control" value={category} onChange={e => setCategory(e.target.value)}>
                  <option value="">Select</option>{CATS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Product Photo</label>
                {preview && <img src={preview} alt="preview" style={{ width:"100%", height:140, objectFit:"cover", borderRadius:10, marginBottom:8 }}/>}
                <label style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 14px", border:"2px dashed #e0e7ff", borderRadius:10, cursor:"pointer", background:"#fafbff" }}>
                  <Upload size={16} color="#a0aec0"/>
                  <span style={{ fontSize:13, color:"#6c757d" }}>{editing ? "Upload new photo (leave empty to keep current)" : "Upload photo"}</span>
                  <input type="file" accept="image/*" style={{ display:"none" }} onChange={handlePhoto}/>
                </label>
              </div>
              <button type="submit" className="btn btn-primary btn-full" disabled={!!saving}>
                {editing ? <><Pencil size={14}/> Update Product</> : <><PlusCircle size={14}/> Add Product</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
