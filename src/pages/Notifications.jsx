import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../App"
import { Bell, ShoppingCart, DollarSign, Star, Truck, User, AlertTriangle, X, RefreshCw } from "lucide-react"

const ICON_MAP = {
  Order:    ShoppingCart,
  Payment:  DollarSign,
  Review:   Star,
  Delivery: Truck,
  User:     User,
  Alert:    AlertTriangle,
}

const BG_MAP = {
  Order:"#e6f0ff", Payment:"#d4f5ec", Review:"#fffbe6",
  Delivery:"#fce4ec", User:"#f0ebff", Alert:"#fff3cd",
}

export default function Notifications({ user, setNotifCount }) {
  const [notifs,  setNotifs]  = useState([])
  const [filter,  setFilter]  = useState("All")
  const [loading, setLoading] = useState("")
  const [error,   setError]   = useState("")

  useEffect(() => {
    loadNotifications()
    // poll every 15 seconds for new notifications
    const iv = setInterval(loadNotifications, 15000)
    return () => clearInterval(iv)
  }, [])

  const loadNotifications = async () => {
    setLoading("Loading...")
    try {
      const r = await axios.get(`${API}/get_notifications?user_id=${user?.id}`)
      const data = r.data || []
      setNotifs(data)
      setNotifCount(data.filter(n => !n.is_read).length)
      setLoading("")
    } catch (err) {
      setError(err.message)
      setLoading("")
    }
  }

  const markAllRead = async () => {
    try {
      const data = new FormData()
      data.append("user_id", user?.id)
      await axios.post(`${API}/mark_notifications_read`, data)
      setNotifs(prev => prev.map(n => ({...n, is_read:1})))
      setNotifCount(0)
    } catch (err) {
      setError(err.message)
    }
  }

  const dismiss = async (id) => {
    try {
      const data = new FormData()
      data.append("notification_id", id)
      await axios.post(`${API}/delete_notification`, data)
      setNotifs(prev => prev.filter(n => n.id !== id))
    } catch {
      // remove from UI even if API fails
      setNotifs(prev => prev.filter(n => n.id !== id))
    }
  }

  const TYPES    = ["All","Order","Payment","Review","Delivery","User","Alert"]
  const filtered = filter === "All" ? notifs : notifs.filter(n => n.type === filter)
  const unread   = notifs.filter(n => !n.is_read).length

  return (
    <div className="fade-in">
      <div className="topbar">
        <h2 className="page-title" style={{ margin:0 }}>
          Notifications {unread > 0 && <span>({unread} new)</span>}
        </h2>
        <div style={{ display:"flex", gap:10, alignItems:"center" }}>
          <button className="btn btn-ghost btn-sm" onClick={loadNotifications}>
            <RefreshCw size={13}/> Refresh
          </button>
          {unread > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={markAllRead}>
              Mark all read
            </button>
          )}
        </div>
      </div>

      {error   && <div className="alert alert-error">{error}</div>}
      {loading && <div className="alert alert-loading">{loading}</div>}

      <div className="pill-row">
        {TYPES.map(t => (
          <button key={t} className={`pill ${filter===t?"active":""}`} onClick={() => setFilter(t)}>
            {t}{t==="All" && unread > 0 ? ` (${unread})` : ""}
          </button>
        ))}
      </div>

      {filtered.length === 0 && !loading && (
        <div className="empty-state">
          <div className="icon"><Bell size={48} strokeWidth={1} color="#6c757d"/></div>
          <p>No notifications yet</p>
          <div style={{ fontSize:13, color:"#6c757d", marginTop:8 }}>
            Notifications will appear here when orders, payments and reviews come in.
          </div>
        </div>
      )}

      {filtered.map(n => {
        const Icon    = ICON_MAP[n.type] || Bell
        const bg      = BG_MAP[n.type]   || "#f0f4ff"
        const isUnread = !n.is_read
        return (
          <div key={n.id} className={`notif-item ${isUnread?"unread":""}`}>
            {isUnread && <div className="notif-bar"/>}
            <div className="notif-icon" style={{ background:bg }}>
              <Icon size={20} color="#4f8ef7"/>
            </div>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                <div style={{ fontWeight:800, fontSize:14, marginBottom:3 }}>{n.title}</div>
                <div style={{ display:"flex", gap:8, alignItems:"center", flexShrink:0, marginLeft:12 }}>
                  <span style={{ fontSize:11, color:"#6c757d", fontWeight:700 }}>
                    {n.created_at?.slice(0,16)||"—"}
                  </span>
                  <button onClick={() => dismiss(n.id)} style={{ background:"none", border:"none", cursor:"pointer", display:"flex", alignItems:"center", color:"#ccc" }}>
                    <X size={15}/>
                  </button>
                </div>
              </div>
              <div style={{ fontSize:12, color:"#6c757d", lineHeight:1.5 }}>{n.body}</div>
              <div style={{ marginTop:6 }}>
                <span style={{ fontSize:10, fontWeight:800, background:bg, padding:"2px 8px", borderRadius:10 }}>{n.type}</span>
                {isUnread && <span style={{ fontSize:10, fontWeight:800, color:"#4f8ef7", marginLeft:8 }}>New</span>}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
