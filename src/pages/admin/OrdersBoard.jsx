import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { Clock, Truck, Package, CheckCircle, XCircle } from "lucide-react"

const COLS = [
  { id:"Pending",    label:"Pending",    Icon: Clock,        color:"#b45309" },
  { id:"Dispatched", label:"Dispatched", Icon: Truck,        color:"#2563eb" },
  { id:"Delivered",  label:"Delivered",  Icon: Package,      color:"#00a878" },
  { id:"Paid",       label:"Paid",       Icon: CheckCircle,  color:"#00a878" },
  { id:"Cancelled",  label:"Cancelled",  Icon: XCircle,      color:"#dc2626" },
]

export default function OrdersBoard({ toast }) {
  const [orders,   setOrders]   = useState([])
  const [dragCard, setDragCard] = useState(null)
  const [overCol,  setOverCol]  = useState(null)
  const [loading,  setLoading]  = useState("")
  const [error,    setError]    = useState("")

  useEffect(() => { loadOrders() }, [])
  const loadOrders = async () => {
    setLoading("Loading orders...")
    try { const r = await axios.get(`${API}/get_orders`); setOrders(r.data); setLoading("") }
    catch (err) { setLoading(""); setError(err.message) }
  }
  const updateStatus = async (order_id, status) => {
    try { const data = new FormData(); data.append("order_id", order_id); data.append("status", status); await axios.post(`${API}/update_delivery`, data); toast(`Moved to ${status}`); loadOrders() }
    catch (err) { toast("Error: " + err.message) }
  }
  const onDrop = (colId) => {
    if (dragCard && dragCard.status !== colId) updateStatus(dragCard.id, colId)
    setDragCard(null); setOverCol(null)
  }

  return (
    <div className="fade-in">
      <h2 className="page-title">Orders <span>Board</span></h2>
      {error   && <div className="alert alert-error">{error}</div>}
      {loading && <div className="alert alert-loading">{loading}</div>}
      <div className="kanban-board">
        {COLS.map(col => {
          const colOrders = orders.filter(o => o.status === col.id)
          return (
            <div key={col.id} className={`kanban-col ${overCol===col.id?"drag-over":""}`}
              onDragOver={e => { e.preventDefault(); setOverCol(col.id) }} onDrop={() => onDrop(col.id)}>
              <div className="kanban-col-header">
                <div className="kanban-col-title" style={{ color:col.color, display:"flex", alignItems:"center", gap:6 }}>
                  <col.Icon size={14}/> {col.label}
                </div>
                <div className="kanban-count">{colOrders.length}</div>
              </div>
              {colOrders.length === 0 && <div style={{ textAlign:"center", padding:"20px 0", color:"#e0e7ff" }}><Package size={28} strokeWidth={1}/></div>}
              {colOrders.map(o => (
                <div key={o.id} className={`kanban-card ${dragCard?.id===o.id?"dragging":""}`}
                  draggable onDragStart={() => setDragCard(o)} onDragEnd={() => setDragCard(null)}>
                  <div style={{ fontSize:11, color:"#6c757d", fontWeight:700, marginBottom:3 }}>Order #{o.id}</div>
                  <div style={{ fontWeight:800, fontSize:13 }}>User #{o.user_id}</div>
                  {o.amount && <div style={{ fontWeight:900, color:"#00c896", fontSize:13, marginTop:3 }}>KES {parseFloat(o.amount).toLocaleString()}</div>}
                  <div style={{ fontSize:11, color:"#6c757d", marginTop:4 }}>{o.created_at?.slice(0,10)||"—"}</div>
                </div>
              ))}
            </div>
          )
        })}
      </div>
      <div style={{ color:"#6c757d", fontSize:12, fontWeight:700, marginTop:10 }}>Drag cards between columns to update order status</div>
    </div>
  )
}
