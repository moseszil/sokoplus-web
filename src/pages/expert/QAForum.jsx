import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { HelpCircle, MessageCircle, ThumbsUp, Eye, Plus, Check } from "lucide-react"

const CATEGORIES = ["All","Crops","Animals","Soil","Irrigation","Pest Control","Business","General"]

export default function QAForum({ user, go, toast }) {
  const [questions, setQuestions] = useState([])
  const [category,  setCategory]  = useState("All")
  const [loading,   setLoading]   = useState("")
  const [showForm,  setShowForm]  = useState(false)
  const [title,     setTitle]     = useState("")
  const [body,      setBody]      = useState("")
  const [qCat,      setQCat]      = useState("General")

  useEffect(() => { loadQuestions() }, [category])

  const loadQuestions = async () => {
    setLoading("Loading...")
    try {
      const params = category !== "All" ? { category } : {}
      const r = await axios.get(`${API}/get_questions`, { params })
      setQuestions(r.data || [])
      setLoading("")
    } catch { setLoading("") }
  }

  const postQuestion = async (e) => {
    e.preventDefault()
    if (!title.trim() || !body.trim()) { toast("Please fill in all fields"); return }
    try {
      await axios.post(`${API}/post_question`, new URLSearchParams({ farmer_id: user?.id, title, body, category: qCat }))
      toast("Question posted!")
      setTitle(""); setBody(""); setShowForm(false)
      loadQuestions()
    } catch (e) { toast("Error: " + e.message) }
  }

  const STATUS_COLOR = { open:"#ffd166", answered:"#00c896", closed:"#6c757d" }

  return (
    <div className="fade-in">
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
        <h2 className="page-title" style={{ margin:0 }}>Farmers <span>Q&A Forum</span></h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(s => !s)}>
          <Plus size={14}/> Ask Question
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom:16 }}>
          <div style={{ fontWeight:900, fontSize:15, marginBottom:14 }}>Post a Question</div>
          <form onSubmit={postQuestion}>
            <div className="form-group">
              <label className="form-label">Title</label>
              <input className="form-control" placeholder="e.g. What fertilizer for maize?" value={title} onChange={e => setTitle(e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="form-label">Describe your problem</label>
              <textarea className="form-control" style={{ minHeight:90 }} placeholder="Give as much detail as possible..." value={body} onChange={e => setBody(e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-control" value={qCat} onChange={e => setQCat(e.target.value)}>
                {CATEGORIES.filter(c => c !== "All").map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <button type="submit" className="btn btn-primary">Post Question</button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="pill-row" style={{ marginBottom:16 }}>
        {CATEGORIES.map(c => (
          <button key={c} className={`pill ${category===c?"active":""}`} onClick={() => setCategory(c)}>{c}</button>
        ))}
      </div>

      {loading && <div className="alert alert-loading">{loading}</div>}

      {questions.length === 0 && !loading && (
        <div className="empty-state">
          <div className="icon"><HelpCircle size={48} strokeWidth={1} color="#6c757d"/></div>
          <p>No questions yet. Be the first to ask!</p>
        </div>
      )}

      {questions.map(q => (
        <div key={q.id} className="card" style={{ marginBottom:10, cursor:"pointer" }}
             onClick={() => go("question-detail", { question_id: q.id })}>
          <div style={{ display:"flex", alignItems:"flex-start", gap:12 }}>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", gap:8, marginBottom:6, flexWrap:"wrap" }}>
                <span className="badge badge-green" style={{ fontSize:10 }}>{q.category}</span>
                <span style={{ fontSize:10, padding:"3px 8px", borderRadius:20, fontWeight:700,
                  background: STATUS_COLOR[q.status] + "22", color: STATUS_COLOR[q.status] }}>
                  {q.status}
                </span>
              </div>
              <div style={{ fontWeight:800, fontSize:15, color:"#1a1a2e", marginBottom:4 }}>{q.title}</div>
              <div style={{ fontSize:12, color:"#6c757d", lineHeight:1.5 }}>{q.body?.slice(0,120)}...</div>
              <div style={{ display:"flex", gap:16, marginTop:10, fontSize:12, color:"#6c757d" }}>
                <span style={{ display:"flex", alignItems:"center", gap:4 }}><Eye size={12}/> {q.views}</span>
                <span style={{ display:"flex", alignItems:"center", gap:4 }}><MessageCircle size={12}/> {q.answer_count} answers</span>
                <span>by {q.farmer_name}</span>
                <span style={{ marginLeft:"auto" }}>{q.created_at?.slice(0,10)}</span>
              </div>
            </div>
            {q.status === "answered" && <Check size={20} color="#00c896" style={{ flexShrink:0 }}/>}
          </div>
        </div>
      ))}
    </div>
  )
}
