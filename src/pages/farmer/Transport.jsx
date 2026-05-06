import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { Truck, Plus, MapPin, Package } from "lucide-react"

export default function Transport({ user, toast }) {
  const [requests,setRequests]= useState([])
  const [loading, setLoading] = useState("")
  const [showForm,setShowForm]= useState(false)
  const [form,    setForm]    = useState({ pickup:"", destination:"", cargo:"", weight_kg:"", pickup_date:"", budget:"" })
  const [bidForm, setBidForm] = useState({ amount:"", message:"" })
  const [biddingId,setBiddingId]= useState(null)

  useEffect(() => { loadRequests() }, [])

  const loadRequests = async () => {
    setLoading("Loading...")
    try {
      const r = await axios.get(`${API}/get_transport_requests`)
      setRequests(r.data || [])
      setLoading("")
    } catch { setLoading("") }
  }

  const postRequest = async (e) => {
    e.preventDefault()
    if (!form.pickup || !form.destination || !form.cargo) { toast("Fill in pickup, destination and cargo"); return }
    try {
      await axios.post(`${API}/post_transport_request`, new URLSearchParams({ farmer_id: user?.id, ...form }))
      toast("Transport request posted!"); setShowForm(false); setForm({ pickup:"", destination:"", cargo:"", weight_kg:"", pickup_date:"", budget:"" }); loadRequests()
    } catch (e) { toast("Error: " + e.message) }
  }

  const submitBid = async (request_id) => {
    if (!bidForm.amount) { toast("Enter your bid amount"); return }
    try {
      await axios.post(`${API}/bid_transport`, new URLSearchParams({ request_id, driver_id: user?.id, ...bidForm }))
      toast("Bid submitted!"); setBiddingId(null); setBidForm({ amount:"", message:"" }); loadRequests()
    } catch (e) { toast("Error: " + e.message) }
  }

  return (
    <div className="fade-in">
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
        <h2 className="page-title" style={{ margin:0 }}>Transport <span>Marketplace</span></h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(s => !s)}><Plus size={14}/> Post Request</button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom:16 }}>
          <form onSubmit={postRequest}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Pickup Location *</label>
                <input className="form-control" placeholder="e.g. Eldoret Town" value={form.pickup} onChange={e => setForm(f => ({...f, pickup:e.target.value}))}/>
              </div>
              <div className="form-group">
                <label className="form-label">Destination *</label>
                <input className="form-control" placeholder="e.g. Nairobi Wakulima Market" value={form.destination} onChange={e => setForm(f => ({...f, destination:e.target.value}))}/>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Cargo Description *</label>
                <input className="form-control" placeholder="e.g. 200kg Maize bags" value={form.cargo} onChange={e => setForm(f => ({...f, cargo:e.target.value}))}/>
              </div>
              <div className="form-group">
                <label className="form-label">Weight (kg)</label>
                <input className="form-control" type="number" placeholder="e.g. 200" value={form.weight_kg} onChange={e => setForm(f => ({...f, weight_kg:e.target.value}))}/>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Pickup Date</label>
                <input className="form-control" type="date" value={form.pickup_date} onChange={e => setForm(f => ({...f, pickup_date:e.target.value}))}/>
              </div>
              <div className="form-group">
                <label className="form-label">Budget (KES)</label>
                <input className="form-control" type="number" placeholder="Your max budget" value={form.budget} onChange={e => setForm(f => ({...f, budget:e.target.value}))}/>
              </div>
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <button type="submit" className="btn btn-primary">Post Request</button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading && <div className="alert alert-loading">{loading}</div>}
      {requests.length === 0 && !loading && <div className="empty-state"><div className="icon"><Truck size={48} strokeWidth={1} color="#6c757d"/></div><p>No transport requests yet</p></div>}

      {requests.map(r => (
        <div key={r.id} className="card" style={{ marginBottom:10 }}>
          <div style={{ display:"flex", gap:12, marginBottom:10 }}>
            <div style={{ width:44, height:44, borderRadius:12, background:"linear-gradient(135deg,#ff7043,#ffd166)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <Truck size={22} color="#fff"/>
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:900, fontSize:15 }}>{r.cargo}</div>
              <div style={{ fontSize:12, color:"#6c757d", display:"flex", alignItems:"center", gap:4, marginTop:2 }}>
                <MapPin size={11}/> {r.pickup} → {r.destination}
              </div>
            </div>
            <div style={{ textAlign:"right" }}>
              {r.budget && <div style={{ fontWeight:900, color:"#00c896" }}>KES {r.budget}</div>}
              <div style={{ fontSize:11, color:"#6c757d" }}>{r.bid_count} bids</div>
            </div>
          </div>
          <div style={{ display:"flex", gap:16, fontSize:12, color:"#6c757d" }}>
            {r.weight_kg && <span><Package size={11} style={{ display:"inline" }}/> {r.weight_kg}kg</span>}
            {r.pickup_date && <span>📅 {r.pickup_date}</span>}
            <span>by {r.farmer_name}</span>
          </div>
          {biddingId === r.id ? (
            <div style={{ marginTop:12, padding:12, background:"#f8faff", borderRadius:10 }}>
              <div className="form-row">
                <input className="form-control" type="number" placeholder="Your price (KES)" value={bidForm.amount} onChange={e => setBidForm(b => ({...b, amount:e.target.value}))}/>
                <input className="form-control" placeholder="Message (optional)" value={bidForm.message} onChange={e => setBidForm(b => ({...b, message:e.target.value}))}/>
              </div>
              <div style={{ display:"flex", gap:8, marginTop:8 }}>
                <button className="btn btn-primary btn-sm" onClick={() => submitBid(r.id)}>Submit Bid</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setBiddingId(null)}>Cancel</button>
              </div>
            </div>
          ) : (
            <button className="btn btn-primary btn-sm" style={{ marginTop:12 }} onClick={() => setBiddingId(r.id)}>
              <Truck size={13}/> Place Bid
            </button>
          )}
        </div>
      ))}
    </div>
  )
}
