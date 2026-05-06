import React, { useState } from "react"
import axios from "axios"
import { API } from "../App"
import { Flag, ArrowLeft } from "lucide-react"

export default function ReportContent({ user, pageData, go, toast }) {
  const [reason,   setReason]   = useState("")
  const [details,  setDetails]  = useState("")
  const [loading,  setLoading]  = useState("")
  const [error,    setError]    = useState("")
  const [success,  setSuccess]  = useState("")

  const reported_id   = pageData?.reported_id
  const reported_type = pageData?.reported_type || "user"
  const reported_name = pageData?.reported_name || "this item"

  const REASONS = [
    "Fake or misleading product",
    "Inappropriate content",
    "Spam or scam",
    "Counterfeit item",
    "Wrong price or description",
    "Harassment or abuse",
    "Other",
  ]

  const submit = async (e) => {
    e.preventDefault()
    if (!reason) { setError("Please select a reason"); return }
    setLoading("Submitting report..."); setError(""); setSuccess("")
    try {
      const data = new FormData()
      data.append("reporter_id",   user?.id)
      data.append("reported_id",   reported_id)
      data.append("reported_type", reported_type)
      data.append("reason",        reason)
      data.append("details",       details)
      await axios.post(`${API}/submit_report`, data)
      setLoading("")
      setSuccess("Report submitted. Our team will review it shortly.")
      setReason(""); setDetails("")
      toast("Report submitted!")
    } catch (err) { setLoading(""); setError(err.message) }
  }

  return (
    <div className="fade-in">
      <button className="btn btn-ghost btn-sm" style={{ marginBottom:20 }} onClick={() => go(-1)}>
        <ArrowLeft size={14}/> Back
      </button>

      <div style={{ maxWidth:520 }}>
        <h2 className="page-title">
          <Flag size={22} style={{ display:"inline", marginRight:10 }} color="#ff7043"/>
          Report <span>{reported_type}</span>
        </h2>

        <div className="card" style={{ marginBottom:16, background:"#fff0e6", border:"1.5px solid #ffd0b0" }}>
          <div style={{ fontWeight:800, fontSize:13 }}>Reporting: {reported_name}</div>
          <div style={{ fontSize:12, color:"#6c757d", marginTop:4 }}>Reports are anonymous and reviewed by our admin team within 24 hours.</div>
        </div>

        <div className="card">
          <form onSubmit={submit}>
            {error   && <div className="alert alert-error">{error}</div>}
            {loading && <div className="alert alert-loading">{loading}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <div className="form-group">
              <label className="form-label">Reason for Report *</label>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {REASONS.map(r => (
                  <label key={r} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 14px", borderRadius:10, border:`2px solid ${reason===r?"#ff7043":"#e0e7ff"}`, background:reason===r?"#fff0e6":"#fff", cursor:"pointer", fontWeight:700, fontSize:13 }}>
                    <input type="radio" name="reason" value={r} checked={reason===r} onChange={() => setReason(r)} style={{ accentColor:"#ff7043" }}/>
                    {r}
                  </label>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Additional Details (optional)</label>
              <textarea className="form-control" style={{ minHeight:90 }}
                placeholder="Describe the issue in more detail..."
                value={details} onChange={e => setDetails(e.target.value)}/>
            </div>

            <button type="submit" className="btn btn-full" style={{ background:"#ff7043", color:"#fff", padding:12, fontSize:14, justifyContent:"center" }} disabled={!!loading}>
              <Flag size={15}/> Submit Report
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
