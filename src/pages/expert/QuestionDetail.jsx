import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { ArrowLeft, ThumbsUp, Check, Send, Award } from "lucide-react"

export default function QuestionDetail({ pageData, user, go, toast }) {
  const [data,    setData]    = useState(null)
  const [answer,  setAnswer]  = useState("")
  const [loading, setLoading] = useState("")

  const question_id = pageData?.question_id

  useEffect(() => { if (question_id) loadQuestion() }, [question_id])

  const loadQuestion = async () => {
    setLoading("Loading...")
    try {
      const r = await axios.get(`${API}/get_question?question_id=${question_id}`)
      setData(r.data); setLoading("")
    } catch { setLoading("") }
  }

  const postAnswer = async (e) => {
    e.preventDefault()
    if (!answer.trim()) return
    try {
      await axios.post(`${API}/post_answer`, new URLSearchParams({ question_id, expert_id: user?.id, body: answer }))
      toast("Answer posted!")
      setAnswer("")
      loadQuestion()
    } catch (e) { toast("Error: " + e.message) }
  }

  const upvote = async (answer_id) => {
    try {
      await axios.post(`${API}/upvote_answer`, new URLSearchParams({ user_id: user?.id, answer_id }))
      loadQuestion()
    } catch {}
  }

  const accept = async (answer_id) => {
    try {
      await axios.post(`${API}/accept_answer`, new URLSearchParams({ answer_id, question_id }))
      toast("Answer accepted!"); loadQuestion()
    } catch {}
  }

  const q = data?.question
  const answers = data?.answers || []
  const isOwner = q?.farmer_id === user?.id

  return (
    <div className="fade-in">
      <button className="btn btn-ghost btn-sm" style={{ marginBottom:16 }} onClick={() => go("qa-forum")}>
        <ArrowLeft size={14}/> Back to Forum
      </button>
      {loading && <div className="alert alert-loading">{loading}</div>}
      {q && (
        <>
          <div className="card" style={{ marginBottom:16 }}>
            <div style={{ display:"flex", gap:8, marginBottom:10 }}>
              <span className="badge badge-green">{q.category}</span>
            </div>
            <div style={{ fontFamily:"'Righteous',cursive", fontSize:22, color:"#1a1a2e", marginBottom:10 }}>{q.title}</div>
            <div style={{ fontSize:14, color:"#6c757d", lineHeight:1.8, background:"#f8faff", borderRadius:10, padding:14 }}>{q.body}</div>
            <div style={{ fontSize:12, color:"#6c757d", marginTop:10 }}>Asked by {q.farmer_name} · {q.created_at?.slice(0,10)} · {q.views} views</div>
          </div>

          <div style={{ fontWeight:900, fontSize:16, color:"#1a1a2e", marginBottom:12 }}>
            {answers.length} Answer{answers.length !== 1 ? "s" : ""}
          </div>

          {answers.map(a => (
            <div key={a.id} className="card" style={{ marginBottom:10, border: a.is_accepted ? "2px solid #00c896" : "1px solid #e0e7ff", background: a.is_accepted ? "rgba(0,200,150,.04)" : "#fff" }}>
              {a.is_accepted && <div style={{ color:"#00c896", fontWeight:800, fontSize:12, marginBottom:8, display:"flex", alignItems:"center", gap:6 }}><Check size={14}/> Accepted Answer</div>}
              <div style={{ display:"flex", gap:12, marginBottom:10 }}>
                <div style={{ width:40, height:40, borderRadius:"50%", background:"linear-gradient(135deg,#4f8ef7,#845ef7)", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:900, color:"#fff", flexShrink:0 }}>
                  {a.expert_name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight:800, fontSize:14 }}>{a.expert_name}</div>
                  <div style={{ fontSize:11, color:"#6c757d", display:"flex", gap:6 }}>
                    {a.specialty && <span className="badge badge-blue" style={{ fontSize:10 }}>{a.specialty}</span>}
                    {a.is_verified ? <span className="badge badge-green" style={{ fontSize:10 }}>✓ Verified</span> : null}
                  </div>
                </div>
                <div style={{ marginLeft:"auto", fontSize:11, color:"#6c757d" }}>{a.created_at?.slice(0,10)}</div>
              </div>
              <div style={{ fontSize:14, color:"#1a1a2e", lineHeight:1.8 }}>{a.body}</div>
              <div style={{ display:"flex", gap:10, marginTop:12 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => upvote(a.id)}>
                  <ThumbsUp size={13}/> {a.upvotes}
                </button>
                {isOwner && !a.is_accepted && (
                  <button className="btn btn-primary btn-sm" onClick={() => accept(a.id)}>
                    <Check size={13}/> Accept Answer
                  </button>
                )}
              </div>
            </div>
          ))}

          {(user?.role === "expert" || user?.role === "admin") && (
            <div className="card" style={{ marginTop:16 }}>
              <div style={{ fontWeight:900, fontSize:15, marginBottom:12, display:"flex", alignItems:"center", gap:8 }}>
                <Award size={16} color="#4f8ef7"/> Post Your Answer
              </div>
              <form onSubmit={postAnswer}>
                <textarea className="form-control" style={{ minHeight:120, marginBottom:12 }}
                  placeholder="Share your expert knowledge..." value={answer} onChange={e => setAnswer(e.target.value)}/>
                <button type="submit" className="btn btn-primary"><Send size={14}/> Post Answer</button>
              </form>
            </div>
          )}
        </>
      )}
    </div>
  )
}
