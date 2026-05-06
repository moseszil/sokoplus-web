import React, { useState, useEffect } from "react"
import axios from "axios"
import { API, BASE_URL } from "../../App"
import { Star, MapPin, Award, MessageCircle, Search } from "lucide-react"

const SPECIALTIES = ["All","Veterinarian","Agronomist","Pest Control","Irrigation Engineer",
                     "Farm Business Advisor","Soil Scientist","Organic Farming Specialist"]

export default function ExpertDirectory({ go, toast }) {
  const [experts,   setExperts]   = useState([])
  const [specialty, setSpecialty] = useState("All")
  const [county,    setCounty]    = useState("")
  const [loading,   setLoading]   = useState("")

  useEffect(() => { loadExperts() }, [specialty, county])

  const loadExperts = async () => {
    setLoading("Loading experts...")
    try {
      const params = {}
      if (specialty !== "All") params.specialty = specialty
      if (county) params.county = county
      const r = await axios.get(`${API}/get_experts`, { params })
      setExperts(r.data || [])
      setLoading("")
    } catch (e) { setLoading("") }
  }

  return (
    <div className="fade-in">
      <h2 className="page-title">Agricultural <span>Experts</span></h2>

      <div className="card" style={{ marginBottom:16, display:"flex", gap:12, flexWrap:"wrap" }}>
        <div style={{ display:"flex", gap:6, flexWrap:"wrap", flex:1 }}>
          {SPECIALTIES.map(s => (
            <button key={s} className={`pill ${specialty===s?"active":""}`} onClick={() => setSpecialty(s)}>{s}</button>
          ))}
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:8, background:"#f0f4ff", borderRadius:10, padding:"8px 12px", border:"1.5px solid #e0e7ff" }}>
          <MapPin size={14} color="#6c757d"/>
          <input placeholder="Filter by county..." value={county} onChange={e => setCounty(e.target.value)}
            style={{ border:"none", background:"transparent", outline:"none", fontSize:13 }}/>
        </div>
      </div>

      {loading && <div className="alert alert-loading">{loading}</div>}

      {experts.length === 0 && !loading && (
        <div className="empty-state">
          <div className="icon"><Award size={48} strokeWidth={1} color="#6c757d"/></div>
          <p>No experts found for this specialty</p>
        </div>
      )}

      <div className="grid-3">
        {experts.map(e => (
          <div key={e.id} className="card" style={{ textAlign:"center", cursor:"pointer" }}
               onClick={() => go("expert-profile", { expert_id: e.user_id })}>
            <div style={{ width:70, height:70, borderRadius:"50%", background:"linear-gradient(135deg,#00c896,#4f8ef7)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, fontWeight:900, color:"#fff", margin:"0 auto 12px", overflow:"hidden" }}>
              {e.profile_photo
                ? <img src={`${BASE_URL}/static/images/${e.profile_photo}`} style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
                : e.username?.[0]?.toUpperCase()}
            </div>
            <div style={{ fontWeight:900, fontSize:16, color:"#1a1a2e" }}>{e.username}</div>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:6, margin:"6px 0" }}>
              <span className="badge badge-green" style={{ fontSize:11 }}>{e.specialty}</span>
              {e.is_verified ? <span className="badge badge-blue" style={{ fontSize:10 }}>✓ Verified</span> : null}
            </div>
            {e.county && <div style={{ fontSize:12, color:"#6c757d", display:"flex", alignItems:"center", gap:4, justifyContent:"center" }}><MapPin size={11}/>{e.county}</div>}
            <div style={{ fontSize:13, color:"#6c757d", margin:"8px 0" }}>{e.years_experience} yrs experience</div>
            {e.consultation_fee > 0
              ? <div style={{ fontWeight:900, color:"#00c896" }}>KES {e.consultation_fee} / session</div>
              : <div style={{ fontWeight:800, color:"#00c896" }}>Free Consultation</div>}
            <button className="btn btn-primary btn-full" style={{ marginTop:12 }}
              onClick={ev => { ev.stopPropagation(); go("consult-expert", { expert: e }) }}>
              <MessageCircle size={14}/> Consult
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
