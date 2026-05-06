import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { Package, Truck, CheckCircle } from "lucide-react"

export default function MyOrders({ user, toast }) {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState("")
  const [error,   setError]   = useState("")

  useEffect(() => { loadOrders() }, [])
  const loadOrders = async () => {
    setLoading("Loading your orders...")
    try { const r = await axios.get(`${API}/get_user_orders?user_id=${user?.id}`); setOrders(r.data); setLoading("") }
    catch (err) { setLoading(""); setError(err.message) }
  }
  const updateStatus = async (order_id, status) => {
    try {
      const data = new FormData()
      data.append("order_id", order_id); data.append("status", status)
      await axios.post(`${API}/update_delivery`, data)
      toast(`Order updated to ${status}`); loadOrders()
    } catch (err) { toast("Error: " + err.message) }
  }

  const STATUS_BADGE = { Pending:"badge-yellow", Dispatched:"badge-blue", Delivered:"badge-green", Paid:"badge-green", Cancelled:"badge-red" }

  return (
    <div className="fade-in">
      <h2 className="page-title">My <span>Orders</span></h2>
      {error   && <div className="alert alert-error">{error}</div>}
      {loading && <div className="alert alert-loading">{loading}</div>}
      {orders.length === 0 && !loading && <div className="empty-state"><div className="icon"><Package size={48} strokeWidth={1} color="#6c757d"/></div><p>No orders yet</p></div>}
      {orders.map(o => (
        <div key={o.id} className="card" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:14 }}>
          <div>
            <div style={{ fontWeight:900, fontSize:15 }}>Order #{o.id}</div>
            <div style={{ fontSize:12, color:"#6c757d", marginTop:3 }}>Buyer #{o.user_id} · {o.created_at?.slice(0,10)||"—"}</div>
          </div>
          <div style={{ display:"flex", gap:10, alignItems:"center", flexWrap:"wrap" }}>
            <span className={`badge ${STATUS_BADGE[o.status]||"badge-blue"}`}>{o.status}</span>
            {o.status === "Pending"    && <button className="btn btn-primary btn-sm" onClick={() => updateStatus(o.id,"Dispatched")}><Truck size={13}/> Dispatch</button>}
            {o.status === "Dispatched" && <button className="btn btn-primary btn-sm" onClick={() => updateStatus(o.id,"Delivered")}><CheckCircle size={13}/> Mark Delivered</button>}
          </div>
        </div>
      ))}
    </div>
  )
}
