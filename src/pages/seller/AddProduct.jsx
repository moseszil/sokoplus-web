import React, { useState } from "react"
import axios from "axios"
import { API } from "../../App"
import { ArrowLeft, Upload, Package, PlusCircle } from "lucide-react"

const CATS = ["Vegetables","Fruits","Grains","Meat","Dairy","Flowers"]

export default function AddProduct({ go, toast }) {
  const [product_name,        setProduct_name]        = useState("")
  const [product_description, setProduct_description] = useState("")
  const [product_cost,        setProduct_cost]        = useState("")
  const [category,            setCategory]            = useState("")
  const [product_photo,       setProduct_photo]       = useState(null)
  const [preview,             setPreview]             = useState(null)
  const [loading,             setLoading]             = useState("")
  const [error,               setError]               = useState("")
  const [success,             setSuccess]             = useState("")

  const handlePhoto = (e) => {
    const file = e.target.files[0]
    setProduct_photo(file)
    setPreview(URL.createObjectURL(file))
  }

  const submit = async (e) => {
    e.preventDefault()
    setLoading("Adding product..."); setError(""); setSuccess("")
    try {
      const data = new FormData()
      data.append("product_name",        product_name)
      data.append("product_description", product_description)
      data.append("product_cost",        product_cost)
      data.append("category",            category)
      data.append("product_photo",       product_photo)
      const r = await axios.post(`${API}/add_product`, data)
      setLoading(""); setSuccess(r.data.message || "Product added!")
      setProduct_name(""); setProduct_description(""); setProduct_cost(""); setCategory(""); setProduct_photo(null); setPreview(null)
    } catch (err) { setLoading(""); setError(err.message) }
  }

  return (
    <div className="fade-in">
      <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:24 }}>
        <button className="btn btn-ghost btn-sm" onClick={() => go("seller-dashboard")}><ArrowLeft size={14}/> Back</button>
        <h2 className="page-title" style={{ margin:0 }}>Add New <span>Product</span></h2>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18, maxWidth:860, alignItems:"flex-start" }}>
        <div className="card">
          <form onSubmit={submit}>
            {error   && <div className="alert alert-error">{error}</div>}
            {loading && <div className="alert alert-loading">{loading}</div>}
            {success && <div className="alert alert-success">{success}</div>}
            <div className="form-group"><label className="form-label">Product Name</label><input type="text" className="form-control" placeholder="e.g. Fresh Tomatoes" value={product_name} onChange={e => setProduct_name(e.target.value)} required/></div>
            <div className="form-group"><label className="form-label">Description</label><textarea className="form-control" placeholder="Describe your product..." value={product_description} onChange={e => setProduct_description(e.target.value)}/></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Price (KES)</label><input type="number" className="form-control" placeholder="150" value={product_cost} onChange={e => setProduct_cost(e.target.value)} required/></div>
              <div className="form-group"><label className="form-label">Category</label>
                <select className="form-control" value={category} onChange={e => setCategory(e.target.value)}>
                  <option value="">Select category</option>
                  {CATS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Product Photo</label>
              <label style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:8, height:120, border:"2px dashed #e0e7ff", borderRadius:12, cursor:"pointer", background:"#fafbff" }}>
                <Upload size={28} color="#a0aec0"/>
                <span style={{ fontSize:13, color:"#6c757d", fontWeight:700 }}>Click to upload photo</span>
                <input type="file" accept="image/*" style={{ display:"none" }} onChange={handlePhoto} required/>
              </label>
              {preview && <img src={preview} alt="preview" style={{ width:"100%", height:160, objectFit:"cover", borderRadius:10, marginTop:10 }}/>}
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={!!loading}>
              <PlusCircle size={15}/> Add Product
            </button>
          </form>
        </div>
        <div>
          <div style={{ fontWeight:800, fontSize:12, color:"#6c757d", marginBottom:10, textTransform:"uppercase", letterSpacing:.8 }}>Live Preview</div>
          <div className="product-card">
            <div className="product-card-img">
              {preview ? <img src={preview} alt="preview"/> : <Package size={48} strokeWidth={1} color="#a0aec0"/>}
            </div>
            <div className="product-card-body">
              <div className="product-card-name">{product_name || "Product name"}</div>
              <div className="product-card-desc">{product_description || "Description appears here..."}</div>
              <div className="product-card-price">{product_cost ? `KES ${parseFloat(product_cost).toLocaleString()}` : "KES 0"}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
