import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { Users, Plus, MapPin, Leaf } from "lucide-react"

export default function FarmerGroups({ user, go, toast }) {
  const [groups,  setGroups]  = useState([])
  const [loading, setLoading] = useState("")
  const [showForm,setShowForm]= useState(false)
  const [form,    setForm]    = useState({ name:"", description:"", county:"", category:"General" })

  const CATEGORIES = ["General","Maize Farmers","Dairy","Horticulture","Poultry","Livestock","Organic","Exporters"]

  useEffect(() => { loadGroups() }, [])

  const loadGroups = async () => {
    setLoading("Loading groups...")
    try {
      const r = await axios.get(`${API}/get_groups`)
      setGroups(r.data || [])
      setLoading("")
    } catch { setLoading("") }
  }

  const createGroup = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    try {
      await axios.post(`${API}/create_group`, new URLSearchParams({ creator_id: user?.id, ...form }))
      toast("Group created!"); setShowForm(false); setForm({ name:"", description:"", county:"", category:"General" }); loadGroups()
    } catch (e) { toast("Error: " + e.message) }
  }

  const joinGroup = async (group_id) => {
    try {
      const r = await axios.post(`${API}/join_group`, new URLSearchParams({ group_id, user_id: user?.id }))
      toast(r.data.message === "joined" ? "Joined group!" : "Left group")
      loadGroups()
    } catch {}
  }

  return (
    <div className="fade-in">
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
        <h2 className="page-title" style={{ margin:0 }}>Farmer <span>Groups</span></h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(s => !s)}><Plus size={14}/> Create Group</button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom:16 }}>
          <form onSubmit={createGroup}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Group Name *</label>
                <input className="form-control" placeholder="e.g. Kiambu Tomato Farmers" value={form.name} onChange={e => setForm(f => ({...f, name:e.target.value}))}/>
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-control" value={form.category} onChange={e => setForm(f => ({...f, category:e.target.value}))}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">County</label>
                <input className="form-control" placeholder="e.g. Kiambu" value={form.county} onChange={e => setForm(f => ({...f, county:e.target.value}))}/>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input className="form-control" placeholder="What is this group about?" value={form.description} onChange={e => setForm(f => ({...f, description:e.target.value}))}/>
              </div>
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <button type="submit" className="btn btn-primary">Create Group</button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading && <div className="alert alert-loading">{loading}</div>}
      {groups.length === 0 && !loading && <div className="empty-state"><div className="icon"><Users size={48} strokeWidth={1} color="#6c757d"/></div><p>No groups yet. Create one!</p></div>}

      <div className="grid-3">
        {groups.map(g => (
          <div key={g.id} className="card" style={{ cursor:"pointer" }} onClick={() => go("group-detail", { group_id: g.id })}>
            <div style={{ width:50, height:50, borderRadius:14, background:"linear-gradient(135deg,#00c896,#4f8ef7)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, marginBottom:10 }}><Leaf/></div>
            <div style={{ fontWeight:900, fontSize:15, marginBottom:4 }}>{g.name}</div>
            <span className="badge badge-green" style={{ fontSize:10, marginBottom:8 }}>{g.category}</span>
            {g.county && <div style={{ fontSize:12, color:"#6c757d", display:"flex", alignItems:"center", gap:4 }}><MapPin size={11}/>{g.county}</div>}
            <div style={{ fontSize:12, color:"#6c757d", marginTop:4 }}><Users size={11} style={{ display:"inline" }}/> {g.member_count} members</div>
            {g.description && <div style={{ fontSize:12, color:"#6c757d", marginTop:8, lineHeight:1.5 }}>{g.description?.slice(0,80)}</div>}
            <button className="btn btn-primary btn-full btn-sm" style={{ marginTop:12 }}
              onClick={ev => { ev.stopPropagation(); joinGroup(g.id) }}>Join Group</button>
          </div>
        ))}
      </div>
    </div>
  )
}
