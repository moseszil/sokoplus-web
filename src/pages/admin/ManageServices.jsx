import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { Search, Layers, Trash2 } from "lucide-react"

export default function ManageServices({ toast }) {
  const [services, setServices] = useState([])
  const [search,   setSearch]   = useState("")
  const [loading,  setLoading]  = useState("")
  const [error,    setError]    = useState("")

  useEffect(() => { loadServices() }, [])
  const loadServices = async () => {
    setLoading("Loading services...")
    try { const r = await axios.get(`${API}/get_services`); setServices(r.data); setLoading("") }
    catch (err) { setLoading(""); setError(err.message) }
  }
  const remove = async (service_id) => {
    if (!confirm("Delete this service?")) return
    try { const data = new FormData(); data.append("service_id", service_id); await axios.post(`${API}/delete_service`, data); toast("Deleted"); loadServices() }
    catch (err) { toast("Error: " + err.message) }
  }

  const CAT_COLOR = { Design:"#f72585", Coding:"#4f8ef7", Writing:"#ff7043", Marketing:"#00c896", Video:"#f72585", Music:"#845ef7" }
  const filtered  = services.filter(s => s.title?.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="fade-in">
      <div className="topbar">
        <h2 className="page-title" style={{ margin:0 }}>Manage <span>Services</span></h2>
        <div className="search-box"><Search size={15} color="#6c757d"/><input placeholder="Search services..." value={search} onChange={e => setSearch(e.target.value)}/></div>
      </div>
      {error   && <div className="alert alert-error">{error}</div>}
      {loading && <div className="alert alert-loading">{loading}</div>}
      <div className="grid-3">
        {filtered.map(s => (
          <div key={s.id} className="service-card">
            <div className="service-card-top" style={{ background:CAT_COLOR[s.category]||"#4f8ef7" }}/>
            <div style={{ width:46, height:46, borderRadius:12, background:"#f0f4ff", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:12 }}>
              <Layers size={22} color={CAT_COLOR[s.category]||"#4f8ef7"}/>
            </div>
            <div style={{ fontWeight:900, fontSize:15, marginBottom:4 }}>{s.title}</div>
            {s.category && <span className="badge badge-blue" style={{ fontSize:10, marginBottom:8, display:"inline-block" }}>{s.category}</span>}
            <div style={{ fontSize:12, color:"#6c757d", marginBottom:14, lineHeight:1.6 }}>{s.description}</div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div style={{ fontSize:18, fontWeight:900, color:CAT_COLOR[s.category]||"#4f8ef7" }}>KES {parseFloat(s.price||0).toLocaleString()}</div>
              <button className="btn btn-danger btn-sm" onClick={() => remove(s.id)}><Trash2 size={13}/> Delete</button>
            </div>
          </div>
        ))}
      </div>
      {filtered.length === 0 && !loading && <div className="empty-state"><div className="icon"><Layers size={48} strokeWidth={1} color="#6c757d"/></div><p>No services found</p></div>}
    </div>
  )
}
