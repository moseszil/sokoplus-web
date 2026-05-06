import React, { useState } from "react"
import axios from "axios"
import { API } from "../../App"
import { Search, MapPin, Package, CheckCircle, Truck, ClipboardList, Home, Phone } from "lucide-react"

export default function TrackOrder() {
  const [order_id, setOrder_id] = useState("")
  const [order,    setOrder]    = useState(null)
  const [loading,  setLoading]  = useState("")
  const [error,    setError]    = useState("")

  const submit = async (e) => {
    e.preventDefault()
    setLoading("Tracking your order..."); setError(""); setOrder(null)
    try {
      const r = await axios.get(`${API}/track_order?order_id=${order_id}`)
      setLoading("")
      if (r.data?.id) setOrder(r.data)
      else setError("Order not found. Check your order ID.")
    } catch (err) { setLoading(""); setError(err.message) }
  }

  const STATUS_IDX = { Pending:0, Dispatched:2, Delivered:3, Paid:3 }
  const STEPS = [
    { Icon: ClipboardList, label:"Order Placed",      desc:"Received and confirmed."  },
    { Icon: Package,       label:"Preparing",          desc:"Seller is packaging."     },
    { Icon: Truck,         label:"Out for Delivery",   desc:"Rider is on the way!"     },
    { Icon: Home,          label:"Delivered",          desc:"Package at your door!"    },
  ]
  const PINS = [
    { x:"15%", y:"70%", Icon: Package, label:"Seller", bg:"#e0f7fa" },
    { x:"42%", y:"32%", Icon: Truck,   label:"Rider",  bg:"#fff9c4", pulse:true },
    { x:"75%", y:"62%", Icon: Home,    label:"You",    bg:"#e8f5e9" },
  ]
  const mapStep = order ? (STATUS_IDX[order.status] ?? 0) : 0

  return (
    <div className="fade-in">
      <h2 className="page-title">Track <span>My Order</span></h2>

      <div className="card" style={{ maxWidth:500, marginBottom:20 }}>
        <form onSubmit={submit}>
          {error   && <div className="alert alert-error">{error}</div>}
          {loading && <div className="alert alert-loading">{loading}</div>}
          <div className="form-group">
            <label className="form-label">Enter Order ID</label>
            <input type="text" className="form-control" placeholder="e.g. 42"
              value={order_id} onChange={e => setOrder_id(e.target.value)}/>
          </div>
          <button type="submit" className="btn btn-primary" disabled={!!loading}>
            <Search size={14}/> Track Order
          </button>
        </form>
      </div>

      {order && (
        <div className="fade-in">
          <div className="card" style={{ marginBottom:16, background:"linear-gradient(90deg,rgba(79,142,247,.06),rgba(0,200,150,.04))", border:"1.5px solid rgba(79,142,247,.15)" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:12 }}>
              <div>
                <div style={{ fontWeight:900, fontSize:16 }}>Order #{order.id}</div>
                <div style={{ fontSize:13, color:"#6c757d", marginTop:3 }}>Customer #{order.user_id}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                {order.amount && <div style={{ fontWeight:900, fontSize:20, color:"#00c896" }}>KES {parseFloat(order.amount).toLocaleString()}</div>}
                <span className={`badge ${order.status==="Delivered"||order.status==="Paid"?"badge-green":order.status==="Dispatched"?"badge-blue":"badge-yellow"}`}>{order.status}</span>
              </div>
            </div>
          </div>

          <div className="grid-2" style={{ alignItems:"flex-start" }}>
            <div className="card">
              <div style={{ display:"flex", alignItems:"center", gap:8, fontWeight:900, fontSize:14, marginBottom:12 }}>
                <MapPin size={16} color="#4f8ef7"/> Live Map
              </div>
              <div className="map-box">
                <div style={{ position:"absolute", top:"50%", left:0, right:0, height:4, background:"rgba(255,255,255,.6)", borderRadius:2 }}/>
                <div style={{ position:"absolute", left:"40%", top:0, bottom:0, width:4, background:"rgba(255,255,255,.5)", borderRadius:2 }}/>
                <svg style={{ position:"absolute", inset:0, width:"100%", height:"100%", overflow:"visible" }} viewBox="0 0 100 100" preserveAspectRatio="none">
                  <defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#4f8ef7"/><stop offset="100%" stopColor="#00c896"/></linearGradient></defs>
                  <path d="M 15 70 Q 30 32 42 32 Q 60 32 75 62" fill="none" stroke="url(#rg)" strokeWidth="1.5" strokeDasharray="4 2" opacity=".8" vectorEffect="non-scaling-stroke"/>
                </svg>
                {PINS.map((pin,i) => (
                  <div key={i} className={`map-pin ${pin.pulse&&order.status==="Dispatched"?"pulse":""}`} style={{ left:pin.x, top:pin.y }}>
                    <div className="map-pin-icon" style={{ background:pin.bg }}>
                      <pin.Icon size={18} color="#4f8ef7"/>
                    </div>
                    <div className="map-pin-label">{pin.label}</div>
                  </div>
                ))}
                <div style={{ position:"absolute", top:10, right:10, background:"rgba(26,26,46,.85)", color:"#fff", padding:"6px 12px", borderRadius:10, fontSize:11, fontWeight:800 }}>
                  {order.status === "Delivered" ? "Delivered" : "In Transit"}
                </div>
              </div>
            </div>

            <div className="card">
              <div style={{ display:"flex", alignItems:"center", gap:8, fontWeight:900, fontSize:14, marginBottom:16 }}>
                <ClipboardList size={16} color="#4f8ef7"/> Delivery Timeline
              </div>
              <div className="timeline">
                {STEPS.map((step,i) => {
                  const done = i < mapStep, cur = i === mapStep
                  return (
                    <div key={i} className="timeline-step">
                      <div className="timeline-dot" style={{ background:done?"#00c896":cur?"#4f8ef7":"#f0f4ff", color:done||cur?"#fff":"#6c757d", boxShadow:cur?"0 0 0 4px rgba(79,142,247,.2)":"none" }}>
                        {done ? <CheckCircle size={16}/> : <step.Icon size={16}/>}
                      </div>
                      <div style={{ paddingTop:4 }}>
                        <div style={{ fontWeight:900, fontSize:13, color:done?"#00c896":cur?"#4f8ef7":"#6c757d" }}>{step.label}</div>
                        {(done||cur) && <div style={{ fontSize:12, color:"#6c757d", marginTop:3 }}>{step.desc}</div>}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
