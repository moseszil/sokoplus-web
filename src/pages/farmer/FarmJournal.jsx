import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { BookOpen, Plus, Trash2, Sun, Cloud, CloudRain } from "lucide-react"

const CATEGORIES = ["General","Planting","Watering","Fertilizing","Spraying","Harvesting","Maintenance","Observation"]
const WEATHER    = ["Sunny","Cloudy","Rainy","Windy","Dry"]

export default function FarmJournal({ user, toast }) {
  const [entries,  setEntries]  = useState([])
  const [loading,  setLoading]  = useState("")
  const [showForm, setShowForm] = useState(false)
  const [form,     setForm]     = useState({ title:"", activity:"", category:"General", field_name:"", weather:"Sunny" })

  useEffect(() => { loadEntries() }, [])

  const loadEntries = async () => {
    setLoading("Loading journal...")
    try {
      const r = await axios.get(`${API}/get_journal?user_id=${user?.id}`)
      setEntries(r.data || [])
      setLoading("")
    } catch { setLoading("") }
  }

  const addEntry = async (e) => {
    e.preventDefault()
    if (!form.activity.trim()) { toast("Please describe the activity"); return }
    try {
      await axios.post(`${API}/add_journal_entry`, new URLSearchParams({ user_id: user?.id, ...form }))
      toast("Entry saved!"); setShowForm(false); setForm({ title:"", activity:"", category:"General", field_name:"", weather:"Sunny" }); loadEntries()
    } catch (e) { toast("Error: " + e.message) }
  }

  const deleteEntry = async (id) => {
    try {
      await axios.post(`${API}/delete_journal_entry`, new URLSearchParams({ entry_id: id }))
      setEntries(entries.filter(e => e.id !== id))
      toast("Entry deleted")
    } catch {}
  }

  const WEATHER_ICON = { Sunny:<Sun size={14} color="#ffd166"/>, Cloudy:<Cloud size={14} color="#6c757d"/>, Rainy:<CloudRain size={14} color="#4f8ef7"/> }

  return (
    <div className="fade-in">
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
        <h2 className="page-title" style={{ margin:0 }}>Farm <span>Journal</span></h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(s => !s)}><Plus size={14}/> New Entry</button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom:16 }}>
          <form onSubmit={addEntry}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Title (optional)</label>
                <input className="form-control" placeholder="e.g. Planted maize - Field A" value={form.title} onChange={e => setForm(f => ({...f, title:e.target.value}))}/>
              </div>
              <div className="form-group">
                <label className="form-label">Field / Plot Name</label>
                <input className="form-control" placeholder="e.g. Field A, Plot 1" value={form.field_name} onChange={e => setForm(f => ({...f, field_name:e.target.value}))}/>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Activity *</label>
              <textarea className="form-control" style={{ minHeight:90 }} placeholder="Describe what you did today on the farm..." value={form.activity} onChange={e => setForm(f => ({...f, activity:e.target.value}))}/>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-control" value={form.category} onChange={e => setForm(f => ({...f, category:e.target.value}))}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Weather</label>
                <select className="form-control" value={form.weather} onChange={e => setForm(f => ({...f, weather:e.target.value}))}>
                  {WEATHER.map(w => <option key={w}>{w}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <button type="submit" className="btn btn-primary">Save Entry</button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading && <div className="alert alert-loading">{loading}</div>}
      {entries.length === 0 && !loading && (
        <div className="empty-state"><div className="icon"><BookOpen size={48} strokeWidth={1} color="#6c757d"/></div><p>No journal entries yet. Start logging your farm activities!</p></div>
      )}

      {entries.map(e => (
        <div key={e.id} className="card" style={{ marginBottom:10 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", gap:8, marginBottom:6, flexWrap:"wrap" }}>
                <span className="badge badge-green" style={{ fontSize:10 }}>{e.category}</span>
                {e.field_name && <span className="badge badge-blue" style={{ fontSize:10 }}>📍 {e.field_name}</span>}
                {e.weather && <span style={{ fontSize:10, display:"flex", alignItems:"center", gap:3, color:"#6c757d" }}>{WEATHER_ICON[e.weather] || "🌤"} {e.weather}</span>}
              </div>
              {e.title && <div style={{ fontWeight:900, fontSize:15, color:"#1a1a2e", marginBottom:4 }}>{e.title}</div>}
              <div style={{ fontSize:13, color:"#6c757d", lineHeight:1.7 }}>{e.activity}</div>
              <div style={{ fontSize:11, color:"#6c757d", marginTop:8 }}>{e.created_at?.slice(0,16)}</div>
            </div>
            <button onClick={() => deleteEntry(e.id)} style={{ background:"none", border:"none", cursor:"pointer", marginLeft:10 }}>
              <Trash2 size={16} color="#ef4444"/>
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
