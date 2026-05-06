import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { Star, Send, ChevronDown } from "lucide-react"

export default function Reviews({ user, toast }) {
  const [services,   setServices]   = useState([])
  const [reviews,    setReviews]    = useState([])
  const [service_id, setService_id] = useState("")
  const [rating,     setRating]     = useState(5)
  const [comment,    setComment]    = useState("")
  const [hover,      setHover]      = useState(0)
  const [loading,    setLoading]    = useState("")
  const [error,      setError]      = useState("")
  const [success,    setSuccess]    = useState("")
  const [showForm,   setShowForm]   = useState(false)

  useEffect(() => { loadServices() }, [])
  useEffect(() => { if (service_id) loadReviews() }, [service_id])

  const loadServices = async () => {
    try { const r = await axios.get(`${API}/get_services`); setServices(r.data) }
    catch (err) { setError(err.message) }
  }
  const loadReviews = async () => {
    try { const r = await axios.get(`${API}/get_reviews?service_id=${service_id}`); setReviews(r.data) }
    catch (err) { setError(err.message) }
  }
  const submit = async (e) => {
    e.preventDefault()
    setLoading("Submitting..."); setError(""); setSuccess("")
    try {
      const data = new FormData()
      data.append("user_id",    user?.id)
      data.append("service_id", service_id)
      data.append("rating",     rating)
      data.append("comment",    comment)
      const r = await axios.post(`${API}/add_review`, data)
      setLoading(""); setSuccess(r.data.message || "Review submitted!")
      setComment(""); setRating(5); setShowForm(false); loadReviews()
    } catch (err) { setLoading(""); setError(err.message) }
  }

  const avg  = reviews.length ? (reviews.reduce((a,r) => a+parseInt(r.rating||0), 0)/reviews.length).toFixed(1) : null
  const MOOD = ["","Poor","Fair","Okay","Good","Excellent!"]

  return (
    <div className="fade-in">
      <h2 className="page-title">Reviews <span>& Ratings</span></h2>

      <div className="card" style={{ marginBottom:20 }}>
        {error && <div className="alert alert-error">{error}</div>}
        <div style={{ display:"flex", gap:14, alignItems:"flex-end", flexWrap:"wrap" }}>
          <div className="form-group" style={{ flex:1, marginBottom:0 }}>
            <label className="form-label">Select a Service</label>
            <select className="form-control" value={service_id} onChange={e => setService_id(e.target.value)}>
              <option value="">-- Choose a service --</option>
              {services.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
          </div>
          {service_id && (
            <button className="btn btn-primary" onClick={() => setShowForm(f => !f)}>
              {showForm ? "Cancel" : <><Star size={14}/> Write Review</>}
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom:20 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, fontWeight:900, fontSize:15, marginBottom:16 }}>
            <Star size={16} color="#ffd166"/> Write a Review
          </div>
          <form onSubmit={submit}>
            {loading && <div className="alert alert-loading">{loading}</div>}
            {success && <div className="alert alert-success">{success}</div>}
            <div className="form-group">
              <label className="form-label">Your Rating</label>
              <div style={{ display:"flex", gap:4, marginBottom:6 }}>
                {[1,2,3,4,5].map(n => (
                  <Star key={n} size={28} fill={n<=(hover||rating)?"#ffd166":"none"} color={n<=(hover||rating)?"#ffd166":"#d0d0d0"}
                    style={{ cursor:"pointer", transition:".15s" }}
                    onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)} onClick={() => setRating(n)}/>
                ))}
              </div>
              <div style={{ fontSize:13, color:"#6c757d", fontWeight:700 }}>{MOOD[rating]}</div>
            </div>
            <div className="form-group">
              <label className="form-label">Your Review</label>
              <textarea className="form-control" placeholder="Share your experience..." value={comment} onChange={e => setComment(e.target.value)}/>
            </div>
            <button type="submit" className="btn btn-primary" disabled={!!loading}>
              <Send size={14}/> Submit Review
            </button>
          </form>
        </div>
      )}

      {service_id && avg && (
        <div className="card" style={{ marginBottom:20, textAlign:"center" }}>
          <div style={{ fontSize:42, fontWeight:900, color:"#b45309" }}>{avg}</div>
          <div style={{ display:"flex", justifyContent:"center", gap:4, margin:"6px 0" }}>
            {[1,2,3,4,5].map(n => <Star key={n} size={20} fill={n<=Math.round(avg)?"#ffd166":"none"} color={n<=Math.round(avg)?"#ffd166":"#d0d0d0"}/>)}
          </div>
          <div style={{ fontSize:13, color:"#6c757d", fontWeight:700 }}>{reviews.length} review{reviews.length!==1?"s":""}</div>
        </div>
      )}

      {service_id && reviews.length === 0 && (
        <div className="empty-state"><div className="icon"><Star size={48} strokeWidth={1} color="#6c757d"/></div><p>No reviews yet — be the first!</p></div>
      )}

      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        {reviews.map((r,i) => (
          <div key={i} className="card">
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
              <div style={{ fontWeight:800 }}>User #{r.user_id}</div>
              <div style={{ display:"flex", gap:3 }}>
                {[1,2,3,4,5].map(n => <Star key={n} size={14} fill={n<=parseInt(r.rating||0)?"#ffd166":"none"} color={n<=parseInt(r.rating||0)?"#ffd166":"#d0d0d0"}/>)}
              </div>
            </div>
            <div style={{ fontSize:14, lineHeight:1.7, background:"#f0f4ff", borderRadius:10, padding:"10px 14px" }}>{r.comment}</div>
            <div style={{ fontSize:11, color:"#6c757d", marginTop:6 }}>{r.created_at?.slice(0,10)||"—"}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
