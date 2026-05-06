import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { Lightbulb, ThumbsUp, Plus } from "lucide-react"

const CATEGORIES = ["All","Crops","Animals","Soil","Irrigation","Pest Control","Seasonal","Business"]

export default function ExpertTips({ user, toast }) {
  const [posts,    setPosts]    = useState([])
  const [category, setCategory] = useState("All")
  const [loading,  setLoading]  = useState("")
  const [showForm, setShowForm] = useState(false)
  const [form,     setForm]     = useState({ title:"", body:"", category:"General" })

  useEffect(() => { loadPosts() }, [category])

  const loadPosts = async () => {
    setLoading("Loading...")
    try {
      const params = category !== "All" ? { category } : {}
      const r = await axios.get(`${API}/get_expert_posts`, { params })
      setPosts(r.data || [])
      setLoading("")
    } catch { setLoading("") }
  }

  const postTip = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.body.trim()) return
    try {
      await axios.post(`${API}/post_expert_tip`, new URLSearchParams({ expert_id: user?.id, ...form }))
      toast("Tip posted!"); setShowForm(false); setForm({ title:"", body:"", category:"General" }); loadPosts()
    } catch (e) { toast("Error: " + e.message) }
  }

  const likePost = async (post_id) => {
    try {
      await axios.post(`${API}/like_post`, new URLSearchParams({ user_id: user?.id, post_id }))
      loadPosts()
    } catch {}
  }

  return (
    <div className="fade-in">
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
        <h2 className="page-title" style={{ margin:0 }}>Expert <span>Tips & Advice</span></h2>
        {(user?.role === "expert" || user?.role === "admin") && (
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(s => !s)}>
            <Plus size={14}/> Post Tip
          </button>
        )}
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom:16 }}>
          <form onSubmit={postTip}>
            <div className="form-group">
              <label className="form-label">Title</label>
              <input className="form-control" placeholder="e.g. How to prevent tomato blight" value={form.title} onChange={e => setForm(f => ({...f, title:e.target.value}))}/>
            </div>
            <div className="form-group">
              <label className="form-label">Your Tip / Advice</label>
              <textarea className="form-control" style={{ minHeight:120 }} value={form.body} onChange={e => setForm(f => ({...f, body:e.target.value}))}/>
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-control" value={form.category} onChange={e => setForm(f => ({...f, category:e.target.value}))}>
                {CATEGORIES.filter(c => c !== "All").map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <button type="submit" className="btn btn-primary">Post</button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="pill-row" style={{ marginBottom:16 }}>
        {CATEGORIES.map(c => <button key={c} className={`pill ${category===c?"active":""}`} onClick={() => setCategory(c)}>{c}</button>)}
      </div>

      {loading && <div className="alert alert-loading">{loading}</div>}
      {posts.length === 0 && !loading && <div className="empty-state"><div className="icon"><Lightbulb size={48} strokeWidth={1} color="#6c757d"/></div><p>No tips yet</p></div>}

      {posts.map(p => (
        <div key={p.id} className="card" style={{ marginBottom:10 }}>
          <div style={{ display:"flex", gap:12, marginBottom:10 }}>
            <div style={{ width:44, height:44, borderRadius:"50%", background:"linear-gradient(135deg,#4f8ef7,#845ef7)", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:900, color:"#fff", fontSize:18, flexShrink:0 }}>
              {p.expert_name?.[0]?.toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight:800, fontSize:14 }}>{p.expert_name}</div>
              <div style={{ display:"flex", gap:6, marginTop:2 }}>
                {p.specialty && <span className="badge badge-blue" style={{ fontSize:10 }}>{p.specialty}</span>}
                {p.is_verified ? <span className="badge badge-green" style={{ fontSize:10 }}>✓</span> : null}
              </div>
            </div>
            <span className="badge badge-green" style={{ marginLeft:"auto", fontSize:10 }}>{p.category}</span>
          </div>
          <div style={{ fontWeight:900, fontSize:15, color:"#1a1a2e", marginBottom:8 }}>{p.title}</div>
          <div style={{ fontSize:13, color:"#6c757d", lineHeight:1.8 }}>{p.body}</div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:12 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => likePost(p.id)}><ThumbsUp size={13}/> {p.likes}</button>
            <span style={{ fontSize:11, color:"#6c757d" }}>{p.created_at?.slice(0,10)}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
