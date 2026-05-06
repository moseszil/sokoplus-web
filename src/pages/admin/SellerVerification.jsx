import React, { useState, useEffect } from "react"
import axios from "axios"
import { API, BASE_URL } from "../../App"
import { CheckCircle, XCircle, Clock, User, Mail, Phone } from "lucide-react"

export default function SellerVerification({ toast }) {
  const [sellers,  setSellers]  = useState([])
  const [loading,  setLoading]  = useState("")
  const [error,    setError]    = useState("")

  useEffect(() => { loadSellers() }, [])

  const loadSellers = async () => {
    setLoading("Loading sellers...")
    try {
      const r = await axios.get(`${API}/get_users`)
      const pending = (r.data || []).filter(u => u.role === "seller")
      setSellers(pending)
      setLoading("")
    } catch (err) { setLoading(""); setError(err.message) }
  }

  const updateStatus = async (user_id, status) => {
    try {
      const data = new FormData()
      data.append("user_id", user_id)
      data.append("status",  status)
      await axios.post(`${API}/update_seller_status`, data)
      toast(status === "approved" ? "Seller approved!" : "Seller rejected")
      loadSellers()
    } catch (err) { toast("Error: " + err.message) }
  }

  const STATUS_STYLE = {
    approved: { badge:"badge-green", label:"Approved"  },
    rejected: { badge:"badge-red",   label:"Rejected"  },
    pending:  { badge:"badge-yellow", label:"Pending"  },
  }

  return (
    <div className="fade-in">
      <h2 className="page-title">Seller <span>Verification</span></h2>
      {error   && <div className="alert alert-error">{error}</div>}
      {loading && <div className="alert alert-loading">{loading}</div>}

      {sellers.length === 0 && !loading && (
        <div className="empty-state">
          <div className="icon"><User size={48} strokeWidth={1} color="#6c757d"/></div>
          <p>No sellers to review</p>
        </div>
      )}

      {sellers.map(s => {
        const st = STATUS_STYLE[s.seller_status||"pending"]
        return (
          <div key={s.id} className="card" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:14 }}>
            <div style={{ display:"flex", gap:14, alignItems:"center" }}>
              <div style={{ width:52, height:52, borderRadius:"50%", overflow:"hidden", background:"linear-gradient(135deg,#ff7043,#ffd166)", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:900, color:"#fff", fontSize:20, flexShrink:0 }}>
                {s.profile_photo
                  ? <img src={`${BASE_URL}/static/images/${s.profile_photo}`} alt={s.username} style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
                  : s.username?.[0]?.toUpperCase()
                }
              </div>
              <div>
                <div style={{ fontWeight:900, fontSize:15 }}>{s.username}</div>
                <div style={{ display:"flex", gap:14, marginTop:4, flexWrap:"wrap" }}>
                  <div style={{ fontSize:12, color:"#6c757d", display:"flex", alignItems:"center", gap:4 }}><Mail size={11}/> {s.email}</div>
                  <div style={{ fontSize:12, color:"#6c757d", display:"flex", alignItems:"center", gap:4 }}><Phone size={11}/> {s.phone||"—"}</div>
                </div>
                <div style={{ marginTop:6 }}>
                  <span className={`badge ${st.badge}`} style={{ display:"inline-flex", alignItems:"center", gap:4 }}>
                    {s.seller_status === "approved" ? <CheckCircle size={10}/> : s.seller_status === "rejected" ? <XCircle size={10}/> : <Clock size={10}/>}
                    {st.label}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display:"flex", gap:10 }}>
              {s.seller_status !== "approved" && (
                <button className="btn btn-primary btn-sm" onClick={() => updateStatus(s.id, "approved")}>
                  <CheckCircle size={13}/> Approve
                </button>
              )}
              {s.seller_status !== "rejected" && (
                <button className="btn btn-danger btn-sm" onClick={() => updateStatus(s.id, "rejected")}>
                  <XCircle size={13}/> Reject
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
