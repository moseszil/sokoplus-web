import React, { useState } from "react"
import axios from "axios"
import { API } from "../../App"
import { MapPin, CreditCard, CheckCircle, ArrowLeft, Smartphone, Handshake } from "lucide-react"

export default function Checkout({ go, cart, user, toast }) {
  const [step,    setStep]    = useState(0)
  const [name,    setName]    = useState(user?.username || "")
  const [phone,   setPhone]   = useState(user?.phone || "")
  const [address, setAddress] = useState("")
  const [notes,   setNotes]   = useState("")
  const [method,  setMethod]  = useState("mpesa")
  const [loading, setLoading] = useState("")
  const [error,   setError]   = useState("")
  const [orderId, setOrderId] = useState(null)

  const STEPS = [
    { label:"Delivery", Icon: MapPin },
    { label:"Payment",  Icon: CreditCard },
    { label:"Done",     Icon: CheckCircle },
  ]

  const placeOrder = async (e) => {
    e.preventDefault()
    setLoading("Placing your order..."); setError("")
    try {
      let lastId = null
      for (const item of cart.items) {
        const data = new FormData()
        data.append("user_id", user?.id)
        const res = await axios.post(`${API}/create_order`, data)
        if (res.data.order_id) {
          lastId = res.data.order_id
          const itemData = new FormData()
          itemData.append("order_id",   res.data.order_id)
          itemData.append("product_id", item.id)
          itemData.append("quantity",   item.qty)
          await axios.post(`${API}/add_order_item`, itemData)
        }
      }
      setOrderId(lastId); cart.clear(); setLoading(""); setStep(2)
      toast("Order placed successfully!")
    } catch (err) { setLoading(""); setError(err.message) }
  }

  if (step === 2) return (
    <div className="fade-in" style={{ maxWidth:480, margin:"0 auto", textAlign:"center", paddingTop:40 }}>
      <CheckCircle size={72} color="#00c896" style={{ marginBottom:16 }}/>
      <h2 style={{ fontFamily:"'Righteous',cursive", fontSize:28, color:"#1a1a2e", marginBottom:8 }}>Order Placed!</h2>
      <p style={{ color:"#6c757d", fontSize:15, marginBottom:24, lineHeight:1.7 }}>Order #{orderId} received. We will notify you when dispatched.</p>
      <div className="card" style={{ marginBottom:20, background:"linear-gradient(135deg,#d4f5ec,#e6f0ff)", border:"none", textAlign:"left" }}>
        {[["Order ID",`#${orderId}`],["Payment",method==="mpesa"?"M-Pesa STK Push":"Cash on Delivery"],["Deliver to",address||"Pickup Point"]].map(([l,v]) => (
          <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:"1px solid rgba(255,255,255,.4)" }}>
            <span style={{ color:"#6c757d", fontWeight:700 }}>{l}</span>
            <span style={{ fontWeight:900 }}>{v}</span>
          </div>
        ))}
      </div>
      <button className="btn btn-dark" style={{ marginRight:10 }} onClick={() => go("track-order")}>
        <MapPin size={14}/> Track Order
      </button>
      <button className="btn btn-primary" onClick={() => go("home")}>Shop More</button>
    </div>
  )

  return (
    <div className="fade-in">
      <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:22 }}>
        <button className="btn btn-ghost btn-sm" onClick={() => go("cart")}><ArrowLeft size={14}/> Back</button>
        <h2 className="page-title" style={{ margin:0 }}>Checkout <span>Flow</span></h2>
      </div>

      <div className="checkout-steps">
        {STEPS.map((s,i) => (
          <div key={i} className="checkout-step">
            <div className={`checkout-dot ${i<step?"done":i===step?"active":"idle"}`}>
              {i < step ? <CheckCircle size={16}/> : <s.Icon size={16}/>}
            </div>
            <div className="checkout-step-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ alignItems:"flex-start" }}>
        <div>
          {step === 0 && (
            <div className="card fade-in">
              <div style={{ display:"flex", alignItems:"center", gap:8, fontWeight:900, fontSize:15, marginBottom:16 }}>
                <MapPin size={16} color="#4f8ef7"/> Delivery Details
              </div>
              {error && <div className="alert alert-error">{error}</div>}
              <div className="form-group"><label className="form-label">Full Name</label><input type="text" className="form-control" placeholder="John Mwangi" value={name} onChange={e => setName(e.target.value)}/></div>
              <div className="form-group"><label className="form-label">Phone Number</label><input type="text" className="form-control" placeholder="0712345678" value={phone} onChange={e => setPhone(e.target.value)}/></div>
              <div className="form-group"><label className="form-label">Delivery Address</label><input type="text" className="form-control" placeholder="e.g. Nairobi, Westlands" value={address} onChange={e => setAddress(e.target.value)}/></div>
              <div className="form-group"><label className="form-label">Notes (optional)</label><textarea className="form-control" placeholder="Any special instructions..." value={notes} onChange={e => setNotes(e.target.value)}/></div>
              <button className="btn btn-primary btn-full" onClick={() => setStep(1)}>Continue to Payment</button>
            </div>
          )}
          {step === 1 && (
            <div className="card fade-in">
              <div style={{ display:"flex", alignItems:"center", gap:8, fontWeight:900, fontSize:15, marginBottom:16 }}>
                <CreditCard size={16} color="#4f8ef7"/> Payment Method
              </div>
              {error && <div className="alert alert-error">{error}</div>}
              {loading && <div className="alert alert-loading">{loading}</div>}
              {[["mpesa", <Smartphone size={24}/>, "M-Pesa", "STK push sent to your phone"],["cod", <Handshake size={24}/>, "Cash on Delivery", "Pay when order arrives"]].map(([v,ic,l,d]) => (
                <div key={v} onClick={() => setMethod(v)} style={{ display:"flex", gap:14, padding:"14px 16px", borderRadius:14, border:`2px solid ${method===v?"#4f8ef7":"#e0e7ff"}`, background:method===v?"#f0f8ff":"#fff", cursor:"pointer", marginBottom:12 }}>
                  <div style={{ color: method===v?"#4f8ef7":"#6c757d" }}>{ic}</div>
                  <div style={{ flex:1 }}><div style={{ fontWeight:900, fontSize:14 }}>{l}</div><div style={{ fontSize:12, color:"#6c757d", marginTop:2 }}>{d}</div></div>
                  <div style={{ width:20, height:20, borderRadius:"50%", border:`2px solid ${method===v?"#4f8ef7":"#e0e7ff"}`, background:method===v?"#4f8ef7":"transparent", display:"flex", alignItems:"center", justifyContent:"center", alignSelf:"center" }}>
                    {method===v && <div style={{ width:8, height:8, borderRadius:"50%", background:"#fff" }}/>}
                  </div>
                </div>
              ))}
              <div style={{ display:"flex", gap:10 }}>
                <button className="btn btn-ghost" onClick={() => setStep(0)}><ArrowLeft size={14}/> Back</button>
                <form onSubmit={placeOrder} style={{ flex:1 }}>
                  <button type="submit" className="btn btn-primary btn-full" disabled={!!loading}>
                    {loading ? "Placing order..." : "Place Order"}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>

        <div className="card" style={{ background:"linear-gradient(135deg,#f8faff,#f0f4ff)", border:"none" }}>
          <div style={{ fontWeight:900, fontSize:15, marginBottom:14 }}>Order Summary</div>
          {cart.items.map(i => (
            <div key={i.id} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", fontSize:13, borderBottom:"1px solid #e0e7ff" }}>
              <span style={{ fontWeight:700 }}>{i.product_name} x {i.qty}</span>
              <span style={{ fontWeight:900, color:"#00c896" }}>KES {(parseFloat(i.product_cost||0)*i.qty).toLocaleString()}</span>
            </div>
          ))}
          <div style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", fontSize:13 }}>
            <span style={{ color:"#6c757d", fontWeight:700 }}>Delivery</span>
            <span style={{ color:"#00c896", fontWeight:800 }}>FREE</span>
          </div>
          <div className="divider"/>
          <div style={{ display:"flex", justifyContent:"space-between" }}>
            <span style={{ fontWeight:900, fontSize:15 }}>Total</span>
            <span style={{ fontWeight:900, fontSize:22, color:"#00c896" }}>KES {cart.total.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
