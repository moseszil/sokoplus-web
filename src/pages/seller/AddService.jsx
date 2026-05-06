import React, { useState } from "react"
import axios from "axios"
import { API } from "../../App"
import { ArrowLeft, Send } from "lucide-react"

const CATS = ["Design","Coding","Writing","Marketing","Video","Music"]

export default function AddService({ user, go }) {
  const [title,       setTitle]       = useState("")
  const [description, setDescription] = useState("")
  const [price,       setPrice]       = useState("")
  const [category,    setCategory]    = useState("")
  const [loading,     setLoading]     = useState("")
  const [error,       setError]       = useState("")
  const [success,     setSuccess]     = useState("")

  const submit = async (e) => {
    e.preventDefault()
    setLoading("Posting service..."); setError(""); setSuccess("")
    try {
      const data = new FormData()
      data.append("seller_id",   user?.id)
      data.append("title",       title)
      data.append("description", description)
      data.append("price",       price)
      data.append("category",    category)
      const r = await axios.post(`${API}/add_service`, data)
      setLoading(""); setSuccess(r.data.message || "Service posted!")
      setTitle(""); setDescription(""); setPrice(""); setCategory("")
    } catch (err) { setLoading(""); setError(err.message) }
  }

  return (
    <div className="fade-in">
      <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:24 }}>
        <button className="btn btn-ghost btn-sm" onClick={() => go("seller-dashboard")}><ArrowLeft size={14}/> Back</button>
        <h2 className="page-title" style={{ margin:0 }}>Post a <span>Service</span></h2>
      </div>
      <div style={{ maxWidth:560 }}>
        <div className="card">
          <form onSubmit={submit}>
            {error   && <div className="alert alert-error">{error}</div>}
            {loading && <div className="alert alert-loading">{loading}</div>}
            {success && <div className="alert alert-success">{success}</div>}
            <div className="form-group"><label className="form-label">Service Title</label><input type="text" className="form-control" placeholder="e.g. Professional Logo Design" value={title} onChange={e => setTitle(e.target.value)} required/></div>
            <div className="form-group"><label className="form-label">Description</label><textarea className="form-control" style={{ minHeight:100 }} placeholder="Describe what you offer, your experience, delivery time..." value={description} onChange={e => setDescription(e.target.value)}/></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Price (KES)</label><input type="number" className="form-control" placeholder="500" value={price} onChange={e => setPrice(e.target.value)} required/></div>
              <div className="form-group"><label className="form-label">Category</label>
                <select className="form-control" value={category} onChange={e => setCategory(e.target.value)}>
                  <option value="">Select category</option>
                  {CATS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={!!loading}>
              <Send size={15}/> Post Service
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
