import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { Package, ChevronDown, ChevronUp, MapPin, FileText } from "lucide-react"

export default function OrderHistory({ user, go }) {
  const [orders,   setOrders]   = useState([])
  const [expanded, setExpanded] = useState(null)
  const [items,    setItems]    = useState({})
  const [loading,  setLoading]  = useState("")
  const [error,    setError]    = useState("")

  useEffect(() => { loadOrders() }, [])

  const loadOrders = async () => {
    setLoading("Loading your orders...")
    try {
      const r = await axios.get(`${API}/get_user_orders?user_id=${user?.id}`)
      setOrders(r.data || [])
      setLoading("")
    } catch (err) { setLoading(""); setError(err.message) }
  }

  const loadItems = async (order_id) => {
    if (items[order_id]) return // already loaded
    try {
      const r = await axios.get(`${API}/get_order_items?order_id=${order_id}`)
      setItems(prev => ({ ...prev, [order_id]: r.data || [] }))
    } catch (err) { setError(err.message) }
  }

  const toggle = (order_id) => {
    if (expanded === order_id) {
      setExpanded(null)
    } else {
      setExpanded(order_id)
      loadItems(order_id)
    }
  }

  const STATUS_BADGE = {
    Pending:"badge-yellow", Dispatched:"badge-blue",
    Delivered:"badge-green", Paid:"badge-green", Cancelled:"badge-red"
  }

  return (
    <div className="fade-in">
      <h2 className="page-title">Order <span>History</span></h2>
      {error   && <div className="alert alert-error">{error}</div>}
      {loading && <div className="alert alert-loading">{loading}</div>}

      {orders.length === 0 && !loading && (
        <div className="empty-state">
          <div className="icon"><Package size={52} strokeWidth={1} color="#6c757d"/></div>
          <p>No orders yet</p>
          <button className="btn btn-primary" style={{ marginTop:16 }} onClick={() => go("home")}>
            <Package size={14}/> Start Shopping
          </button>
        </div>
      )}

      {orders.map(o => (
        <div key={o.id} className="card" style={{ padding:0, overflow:"hidden" }}>

          {/* Order header */}
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"16px 20px", cursor:"pointer", flexWrap:"wrap", gap:12 }}
            onClick={() => toggle(o.id)}>
            <div style={{ display:"flex", gap:16, alignItems:"center" }}>
              <div style={{ width:44, height:44, borderRadius:12, background:"linear-gradient(135deg,#e0e7ff,#d4f5ec)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <Package size={20} color="#4f8ef7"/>
              </div>
              <div>
                <div style={{ fontWeight:900, fontSize:15 }}>Order #{o.id}</div>
                <div style={{ fontSize:12, color:"#6c757d", marginTop:2 }}>{o.created_at?.slice(0,16)||"—"}</div>
              </div>
            </div>
            <div style={{ display:"flex", gap:12, alignItems:"center" }}>
              {o.amount && <div style={{ fontWeight:900, fontSize:18, color:"#00c896" }}>KES {parseFloat(o.amount).toLocaleString()}</div>}
              <span className={`badge ${STATUS_BADGE[o.status]||"badge-blue"}`}>{o.status}</span>
              {expanded === o.id ? <ChevronUp size={18} color="#6c757d"/> : <ChevronDown size={18} color="#6c757d"/>}
            </div>
          </div>

          {/* Expanded items */}
          {expanded === o.id && (
            <div style={{ borderTop:"1px solid #e0e7ff" }}>
              {/* Items */}
              <div style={{ padding:"14px 20px" }}>
                <div style={{ fontWeight:800, fontSize:13, color:"#6c757d", marginBottom:10 }}>Items Ordered</div>
                {!items[o.id] && <div className="alert alert-loading">Loading items...</div>}
                {(items[o.id]||[]).length === 0 && items[o.id] && (
                  <div style={{ fontSize:13, color:"#6c757d" }}>No item details available.</div>
                )}
                {(items[o.id]||[]).map((item,i) => (
                  <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:i < (items[o.id]||[]).length-1 ? "1px solid #f0f4ff" : "none" }}>
                    <div>
                      <div style={{ fontWeight:800, fontSize:14 }}>{item.product_name || `Product #${item.product_id}`}</div>
                      <div style={{ fontSize:12, color:"#6c757d", marginTop:2 }}>Qty: {item.quantity}</div>
                    </div>
                    <div style={{ fontWeight:900, color:"#00c896" }}>
                      KES {(parseFloat(item.price||0) * item.quantity).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>

              {/* Receipt total */}
              <div style={{ padding:"14px 20px", background:"#f8faff", borderTop:"1px solid #e0e7ff", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div style={{ fontWeight:900, fontSize:15 }}>Total</div>
                <div style={{ fontWeight:900, fontSize:20, color:"#00c896" }}>
                  KES {parseFloat(o.amount||0).toLocaleString()}
                </div>
              </div>

              {/* Actions */}
              <div style={{ padding:"12px 20px", borderTop:"1px solid #e0e7ff", display:"flex", gap:10 }}>
                {(o.status === "Dispatched" || o.status === "Pending") && (
                  <button className="btn btn-primary btn-sm" onClick={() => go("track-order", { order_id: o.id })}>
                    <MapPin size={13}/> Track Order
                  </button>
                )}
                <button className="btn btn-ghost btn-sm" onClick={() => go("track-order", { order_id: o.id })}>
                  <FileText size={13}/> View Receipt
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
