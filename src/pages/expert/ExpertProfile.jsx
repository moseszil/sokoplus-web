import React, { useState, useEffect } from "react"
import axios from "axios"
import { API, BASE_URL } from "../../App"
import { ArrowLeft, Award, MapPin, MessageCircle, ThumbsUp } from "lucide-react"

export default function ExpertProfile({ pageData, user, go, toast }) {
  const [expert,  setExpert]  = useState(null)
  const [posts,   setPosts]   = useState([])
  const [loading, setLoading] = useState("")

  const expert_id = pageData?.expert_id

  useEffect(() => {
    if (!expert_id) return
    loadProfile()
    loadPosts()
  }, [expert_id])

  const loadProfile = async () => {
    setLoading("Loading...")
    try {
      const r = await axios.get(`${API}/get_expert_profile?user_id=${expert_id}`)
      setExpert(r.data); setLoading("")
    } catch { setLoading("") }
  }

  const loadPosts = async () => {
    try {
      const r = await axios.get(`${API}/get_expert_posts?expert_id=${expert_id}`)
      setPosts(r.data || [])
    } catch {}
  }

  const likePost = async (post_id) => {
    try {
      await axios.post(`${API}/like_post`, new URLSearchParams({ user_id: user?.id, post_id }))
      loadPosts()
    } catch {}
  }

  if (!expert && !loading) return null

  return (
    <div className="fade-in">
      <button className="btn btn-ghost btn-sm" style={{ marginBottom:16 }} onClick={() => go("experts")}>
        <ArrowLeft size={14}/> Back to Experts
      </button>
      {loading && <div className="alert alert-loading">{loading}</div>}
      {expert && (
        <>
          <div className="card" style={{ background:"linear-gradient(135deg,#1a1a2e,#0f3460)", color:"#fff", marginBottom:16 }}>
            <div style={{ display:"flex", gap:18, alignItems:"center" }}>
              <div style={{ width:80, height:80, borderRadius:"50%", background:"linear-gradient(135deg,#00c896,#4f8ef7)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:32, fontWeight:900, flexShrink:0, overflow:"hidden" }}>
                {expert.profile_photo
                  ? <img src={`${BASE_URL}/static/images/${expert.profile_photo}`} style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
                  : expert.username?.[0]?.toUpperCase()}
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontFamily:"'Righteous',cursive", fontSize:22 }}>{expert.username}</div>
                <div style={{ display:"flex", gap:8, margin:"6px 0", flexWrap:"wrap" }}>
                  <span style={{ background:"rgba(0,200,150,.2)", color:"#00c896", padding:"3px 10px", borderRadius:20, fontSize:12, fontWeight:700 }}>{expert.specialty}</span>
                  {expert.is_verified ? <span style={{ background:"rgba(79,142,247,.2)", color:"#4f8ef7", padding:"3px 10px", borderRadius:20, fontSize:12, fontWeight:700 }}>✓ Verified Expert</span> : null}
                </div>
                {expert.county && <div style={{ fontSize:13, opacity:.7, display:"flex", alignItems:"center", gap:4 }}><MapPin size={12}/>{expert.county}</div>}
                <div style={{ fontSize:13, opacity:.7 }}>{expert.years_experience} years experience</div>
              </div>
              <div style={{ textAlign:"right" }}>
                {expert.consultation_fee > 0
                  ? <><div style={{ fontSize:22, fontWeight:900, color:"#00c896" }}>KES {expert.consultation_fee}</div><div style={{ fontSize:11, opacity:.6 }}>per session</div></>
                  : <div style={{ fontSize:16, fontWeight:900, color:"#00c896" }}>Free Consultation</div>}
              </div>
            </div>
            {expert.bio && <div style={{ marginTop:14, fontSize:14, opacity:.8, lineHeight:1.7, borderTop:"1px solid rgba(255,255,255,.1)", paddingTop:12 }}>{expert.bio}</div>}
            {expert.license_number && <div style={{ marginTop:8, fontSize:12, opacity:.6 }}>License: {expert.license_number}</div>}
            <button className="btn btn-primary" style={{ marginTop:16 }} onClick={() => go("consult-expert", { expert })}>
              <MessageCircle size={14}/> Request Consultation
            </button>
          </div>

          <h3 style={{ fontWeight:900, fontSize:16, color:"#1a1a2e", marginBottom:12 }}>Tips & Advice from {expert.username}</h3>
          {posts.length === 0 && <div className="empty-state" style={{ padding:"20px 0" }}><p>No tips posted yet</p></div>}
          {posts.map(p => (
            <div key={p.id} className="card" style={{ marginBottom:10 }}>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:8 }}>
                <span className="badge badge-green" style={{ fontSize:10 }}>{p.category}</span>
                <span style={{ fontSize:11, color:"#6c757d", marginLeft:"auto" }}>{p.created_at?.slice(0,10)}</span>
              </div>
              <div style={{ fontWeight:900, fontSize:15, marginBottom:6 }}>{p.title}</div>
              <div style={{ fontSize:13, color:"#6c757d", lineHeight:1.7 }}>{p.body}</div>
              <button className="btn btn-ghost btn-sm" style={{ marginTop:10 }} onClick={() => likePost(p.id)}>
                <ThumbsUp size={13}/> {p.likes} Likes
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  )
}
