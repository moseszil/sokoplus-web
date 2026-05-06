import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { Package, Clock, CheckCircle, Star, PlusCircle, Layers, DollarSign } from "lucide-react"

export default function SellerDashboard({ user, go }) {
  const [orders,   setOrders]   = useState([])
  const [services, setServices] = useState([])
  const [loading,  setLoading]  = useState("")
  const [error,    setError]    = useState("")

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    setLoading("Loading...")
    try {
      const [ordersRes, servicesRes] = await Promise.all([
        axios.get(`${API}/get_user_orders?user_id=${user?.id}`),
        axios.get(`${API}/get_seller_services?seller_id=${user?.id}`),
      ])
      setOrders(ordersRes.data   || [])
      setServices(servicesRes.data || [])
      setLoading("")
    } catch (err) { setLoading(""); setError(err.message) }
  }

  // calculate avg rating from real reviews — placeholder until reviews endpoint supports it
  const completedOrders = orders.filter(o => o.status==="Delivered" || o.status==="Paid")
  const pendingOrders   = orders.filter(o => o.status==="Pending")

  const CARDS = [
    { Icon: Package,     value: orders.length,          label:"Total Orders",    bg:"linear-gradient(135deg,#00c896,#4f8ef7)" },
    { Icon: Clock,       value: pendingOrders.length,   label:"Pending",         bg:"linear-gradient(135deg,#ffd166,#ff7043)" },
    { Icon: CheckCircle, value: completedOrders.length, label:"Completed",       bg:"linear-gradient(135deg,#4f8ef7,#845ef7)" },
    { Icon: Layers,      value: services.length,        label:"My Services",     bg:"linear-gradient(135deg,#f72585,#845ef7)" },
  ]

  const STATUS_BADGE = {
    Pending:"badge-yellow", Dispatched:"badge-blue",
    Delivered:"badge-green", Paid:"badge-green", Cancelled:"badge-red"
  }

  return (
    <div className="fade-in">
      <h2 className="page-title">Seller <span>Dashboard</span></h2>
      {error   && <div className="alert alert-error">{error}</div>}
      {loading && <div className="alert alert-loading">{loading}</div>}

      <div className="stats-row">
        {CARDS.map((c,i) => (
          <div key={i} className="stat-card" style={{ background:c.bg }}>
            <c.Icon size={26} style={{ marginBottom:10 }}/>
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div style={{ display:"flex", alignItems:"center", gap:8, fontWeight:900, fontSize:15, marginBottom:16 }}>
            <Layers size={16} color="#4f8ef7"/> Quick Actions
          </div>
          <button className="btn btn-primary btn-full" style={{ marginBottom:10, justifyContent:"flex-start" }} onClick={() => go("add-product")}>
            <PlusCircle size={15}/> Add New Product
          </button>
          <button className="btn btn-ghost btn-full" style={{ marginBottom:10, justifyContent:"flex-start" }} onClick={() => go("add-service")}>
            <Star size={15}/> Post a Service
          </button>
          <button className="btn btn-ghost btn-full" style={{ marginBottom:10, justifyContent:"flex-start" }} onClick={() => go("my-orders")}>
            <Package size={15}/> View My Orders
          </button>
          <button className="btn btn-ghost btn-full" style={{ justifyContent:"flex-start" }} onClick={() => go("earnings")}>
            <DollarSign size={15}/> See Earnings
          </button>
        </div>

        <div className="card">
          <div style={{ display:"flex", alignItems:"center", gap:8, fontWeight:900, fontSize:15, marginBottom:16 }}>
            <Clock size={16} color="#4f8ef7"/> Recent Orders
          </div>
          {orders.length === 0 && !loading && (
            <div className="empty-state" style={{ padding:"20px 0" }}>
              <p>No orders yet</p>
            </div>
          )}
          {orders.slice(0,5).map((o,i) => (
            <div key={o.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:i<4?"1px solid #e0e7ff":"none" }}>
              <div>
                <div style={{ fontWeight:800, fontSize:13 }}>Order #{o.id}</div>
                <div style={{ fontSize:11, color:"#6c757d" }}>User #{o.user_id}</div>
              </div>
              <span className={`badge ${STATUS_BADGE[o.status]||"badge-blue"}`}>{o.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
