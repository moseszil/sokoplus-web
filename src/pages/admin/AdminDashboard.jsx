import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { Users, Package, ShoppingCart, DollarSign, BarChart2, Settings, TrendingUp, Layers } from "lucide-react"

export default function AdminDashboard({ go }) {
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState("")
  const [error,   setError]   = useState("")

  useEffect(() => { loadStats() }, [])
  const loadStats = async () => {
    setLoading("Loading dashboard...")
    try { const r = await axios.get(`${API}/dashboard`); setStats(r.data); setLoading("") }
    catch (err) { setLoading(""); setError(err.message) }
  }

  const STATUS_BADGE = { Pending:"badge-yellow", Dispatched:"badge-blue", Delivered:"badge-green", Paid:"badge-green", Cancelled:"badge-red" }
  const barMax = stats ? Math.max(...(stats.orders_by_status||[]).map(s=>s.count), 1) : 1
  const barColors = ["#ffd166","#4f8ef7","#00c896","#00c896","#ef4444"]

  return (
    <div className="fade-in">
      <h2 className="page-title">Admin <span>Dashboard</span></h2>
      {error   && <div className="alert alert-error">{error}</div>}
      {loading && <div className="alert alert-loading">{loading}</div>}
      {stats && <>
        <div className="stats-row">
          <div className="stat-card" style={{ background:"linear-gradient(135deg,#4f8ef7,#845ef7)" }}><Users size={26} style={{ marginBottom:10 }}/><div className="stat-value">{stats.total_users}</div><div className="stat-label">Total Users</div></div>
          <div className="stat-card" style={{ background:"linear-gradient(135deg,#00c896,#4f8ef7)" }}><Package size={26} style={{ marginBottom:10 }}/><div className="stat-value">{stats.total_products}</div><div className="stat-label">Products</div></div>
          <div className="stat-card" style={{ background:"linear-gradient(135deg,#ff7043,#f72585)" }}><ShoppingCart size={26} style={{ marginBottom:10 }}/><div className="stat-value">{stats.total_orders}</div><div className="stat-label">Orders</div></div>
          <div className="stat-card" style={{ background:"linear-gradient(135deg,#ffd166,#ff7043)" }}><DollarSign size={26} style={{ marginBottom:10 }}/><div className="stat-value">KES {(stats.total_revenue||0).toLocaleString()}</div><div className="stat-label">Revenue</div></div>
        </div>
        <div className="grid-2" style={{ marginBottom:18 }}>
          <div className="card">
            <div style={{ display:"flex", alignItems:"center", gap:8, fontWeight:900, fontSize:15, marginBottom:14 }}><BarChart2 size={16} color="#4f8ef7"/> Orders by Status</div>
            <div style={{ display:"flex", alignItems:"flex-end", gap:10, height:120 }}>
              {(stats.orders_by_status||[]).map((s,i) => (
                <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
                  <div style={{ width:"100%", height:`${Math.max((s.count/barMax)*100,4)}px`, background:barColors[i%barColors.length], borderRadius:"6px 6px 0 0" }}/>
                  <div style={{ fontSize:10, color:"#6c757d", fontWeight:700 }}>{s.status}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <div style={{ display:"flex", alignItems:"center", gap:8, fontWeight:900, fontSize:15, marginBottom:14 }}><Layers size={16} color="#4f8ef7"/> Quick Actions</div>
            <button className="btn btn-primary btn-full" style={{ marginBottom:10, justifyContent:"flex-start" }} onClick={() => go("manage-products")}><Package size={15}/> Manage Products</button>
            <button className="btn btn-ghost  btn-full" style={{ marginBottom:10, justifyContent:"flex-start" }} onClick={() => go("orders-board")}><Settings size={15}/> Orders Board</button>
            <button className="btn btn-ghost  btn-full" style={{ marginBottom:10, justifyContent:"flex-start" }} onClick={() => go("manage-users")}><Users size={15}/> Manage Users</button>
            <button className="btn btn-ghost  btn-full" style={{ justifyContent:"flex-start" }} onClick={() => go("analytics")}><TrendingUp size={15}/> Analytics</button>
          </div>
        </div>
        <div className="card">
          <div style={{ display:"flex", alignItems:"center", gap:8, fontWeight:900, fontSize:15, marginBottom:14 }}><ShoppingCart size={16} color="#4f8ef7"/> Recent Orders</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>#</th><th>Customer</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {(stats.recent_orders||[]).map(o => (
                  <tr key={o.id}>
                    <td style={{ fontWeight:900, color:"#6c757d" }}>#{o.id}</td>
                    <td style={{ fontWeight:700 }}>User #{o.user_id}</td>
                    <td><span className={`badge ${STATUS_BADGE[o.status]||"badge-blue"}`}>{o.status}</span></td>
                    <td style={{ color:"#6c757d", fontSize:12 }}>{o.created_at?.slice(0,10)||"—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </>}
    </div>
  )
}
