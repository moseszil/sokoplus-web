import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { DollarSign, Clock, CheckCircle, Package } from "lucide-react"

export default function Earnings({ user }) {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState("")
  const [error,   setError]   = useState("")

  useEffect(() => { loadOrders() }, [])
  const loadOrders = async () => {
    setLoading("Loading earnings...")
    try { const r = await axios.get(`${API}/get_user_orders?user_id=${user?.id}`); setOrders(r.data); setLoading("") }
    catch (err) { setLoading(""); setError(err.message) }
  }

  const paid    = orders.filter(o => o.status === "Paid")
  const pending = orders.filter(o => ["Pending","Dispatched","Delivered"].includes(o.status))
  const totalEarned  = paid.reduce((s,o) => s + parseFloat(o.amount||0), 0)
  const totalPending = pending.reduce((s,o) => s + parseFloat(o.amount||0), 0)

  return (
    <div className="fade-in">
      <h2 className="page-title">My <span>Earnings</span></h2>
      {error   && <div className="alert alert-error">{error}</div>}
      {loading && <div className="alert alert-loading">{loading}</div>}
      <div className="stats-row">
        <div className="stat-card" style={{ background:"linear-gradient(135deg,#00c896,#4f8ef7)" }}><DollarSign size={26} style={{ marginBottom:10 }}/><div className="stat-value">KES {totalEarned.toLocaleString()}</div><div className="stat-label">Total Earned</div></div>
        <div className="stat-card" style={{ background:"linear-gradient(135deg,#ffd166,#ff7043)" }}><Clock size={26} style={{ marginBottom:10 }}/><div className="stat-value">KES {totalPending.toLocaleString()}</div><div className="stat-label">Pending Payout</div></div>
        <div className="stat-card" style={{ background:"linear-gradient(135deg,#4f8ef7,#845ef7)" }}><CheckCircle size={26} style={{ marginBottom:10 }}/><div className="stat-value">{paid.length}</div><div className="stat-label">Completed Orders</div></div>
        <div className="stat-card" style={{ background:"linear-gradient(135deg,#f72585,#845ef7)" }}><Package size={26} style={{ marginBottom:10 }}/><div className="stat-value">{pending.length}</div><div className="stat-label">Active Orders</div></div>
      </div>
      <div className="card">
        <div style={{ display:"flex", alignItems:"center", gap:8, fontWeight:900, fontSize:15, marginBottom:14 }}>
          <DollarSign size={16} color="#4f8ef7"/> Earnings History
        </div>
        {paid.length === 0 && <div className="empty-state" style={{ padding:"20px 0" }}><p>No paid orders yet</p></div>}
        {paid.map((o,i) => (
          <div key={o.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"12px 0", borderBottom:i<paid.length-1?"1px solid #e0e7ff":"none" }}>
            <div><div style={{ fontWeight:800 }}>Order #{o.id}</div><div style={{ fontSize:12, color:"#6c757d" }}>{o.created_at?.slice(0,10)||"—"}</div></div>
            <div style={{ fontWeight:900, fontSize:16, color:"#00c896" }}>+ KES {parseFloat(o.amount||0).toLocaleString()}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
