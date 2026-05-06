import React, { useState, useEffect, useRef } from "react"
import axios from "axios"
import { API } from "../App"
import { MessageCircle, Send, Search, Users } from "lucide-react"

const ROLE_GRAD = {
  admin:  "linear-gradient(135deg,#845ef7,#f72585)",
  seller: "linear-gradient(135deg,#ff7043,#ffd166)",
  user:   "linear-gradient(135deg,#00c896,#4f8ef7)",
}

export default function Chat({ user }) {
  const [contacts, setContacts] = useState([])
  const [active,   setActive]   = useState(null)
  const [messages, setMessages] = useState([])
  const [text,     setText]     = useState("")
  const [loading,  setLoading]  = useState("")
  const [sending,  setSending]  = useState(false)
  const [error,    setError]    = useState("")
  const endRef    = useRef(null)
  const pollRef   = useRef(null)

  // load contacts on mount
  useEffect(() => {
    loadContacts()
    return () => clearInterval(pollRef.current)
  }, [])

  // load messages whenever active contact changes
  useEffect(() => {
    if (!active) return
    loadMessages(active.id)
    // poll for new messages every 5 seconds
    clearInterval(pollRef.current)
    pollRef.current = setInterval(() => loadMessages(active.id), 5000)
    return () => clearInterval(pollRef.current)
  }, [active])

  // scroll to bottom on new messages
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior:"smooth" })
  }, [messages])

  const loadContacts = async () => {
    setLoading("Loading...")
    try {
      const r = await axios.get(`${API}/get_contacts?user_id=${user?.id}`)
      setContacts(r.data || [])
      setLoading("")
    } catch (err) {
      setError(err.message)
      setLoading("")
    }
  }

  const loadMessages = async (contact_id) => {
    try {
      const r = await axios.get(`${API}/get_messages?sender_id=${user?.id}&receiver_id=${contact_id}`)
      setMessages(r.data || [])
    } catch (err) {
      setError(err.message)
    }
  }

  const send = async () => {
    if (!text.trim() || !active || sending) return
    setSending(true)
    try {
      const data = new FormData()
      data.append("sender_id",   user?.id)
      data.append("receiver_id", active.id)
      data.append("message",     text.trim())
      await axios.post(`${API}/send_message`, data)
      setText("")
      loadMessages(active.id)
      loadContacts() // refresh last message in sidebar
    } catch (err) {
      setError(err.message)
    }
    setSending(false)
  }

  const selectContact = (contact) => {
    setActive(contact)
    setMessages([])
    setError("")
  }

  return (
    <div className="fade-in">
      <h2 className="page-title">Live <span>Chat</span></h2>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="chat-layout">

        {/* ── Contacts sidebar ── */}
        <div className="chat-sidebar">
          <div style={{ padding:"14px 16px", borderBottom:"1px solid #e0e7ff", fontWeight:900, fontSize:14, display:"flex", alignItems:"center", gap:8 }}>
            <MessageCircle size={16} color="#4f8ef7"/> Conversations
          </div>
          <div style={{ padding:"10px 12px", borderBottom:"1px solid #e0e7ff" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, background:"#fff", border:"2px solid #e0e7ff", borderRadius:10, padding:"7px 12px" }}>
              <Search size={13} color="#6c757d"/>
              <input placeholder="Search..." style={{ border:"none", outline:"none", fontSize:13, flex:1, fontFamily:"'Nunito',sans-serif" }}/>
            </div>
          </div>

          <div className="chat-contacts">
            {loading && <div className="alert alert-loading" style={{ margin:10 }}>{loading}</div>}

            {contacts.length === 0 && !loading && (
              <div style={{ textAlign:"center", padding:"30px 16px", color:"#6c757d" }}>
                <Users size={32} strokeWidth={1} style={{ marginBottom:8 }}/>
                <div style={{ fontSize:13, fontWeight:700 }}>No users yet</div>
                <div style={{ fontSize:11, marginTop:4 }}>Users will appear here once they sign up</div>
              </div>
            )}

            {contacts.map(c => (
              <div key={c.id} className={`chat-contact ${active?.id===c.id?"active":""}`} onClick={() => selectContact(c)}>
                <div className="avatar" style={{ width:38, height:38, background:ROLE_GRAD[c.role]||ROLE_GRAD.user, fontSize:14 }}>
                  {c.username?.[0]?.toUpperCase()}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <div style={{ fontWeight:800, fontSize:13 }}>{c.username}</div>
                    {c.unread_count > 0 && (
                      <span style={{ background:"#f72585", color:"#fff", fontSize:10, fontWeight:900, padding:"1px 6px", borderRadius:20 }}>
                        {c.unread_count}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize:11, color:"#6c757d", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                    {c.last_message || c.email}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Chat window ── */}
        <div className="chat-main">
          {!active ? (
            <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10, color:"#6c757d" }}>
              <MessageCircle size={52} strokeWidth={1}/>
              <div style={{ fontWeight:800, fontSize:15 }}>Select a conversation</div>
              <div style={{ fontSize:13 }}>Pick someone from the list to start chatting</div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div style={{ padding:"13px 18px", borderBottom:"1px solid #e0e7ff", display:"flex", alignItems:"center", gap:12, background:"#fff" }}>
                <div className="avatar" style={{ width:40, height:40, background:ROLE_GRAD[active.role]||ROLE_GRAD.user, fontSize:16 }}>
                  {active.username?.[0]?.toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight:900, fontSize:14 }}>{active.username}</div>
                  <div style={{ fontSize:11, color:"#6c757d", fontWeight:700, marginTop:2 }}>{active.role} · {active.email}</div>
                </div>
              </div>

              {/* Messages */}
              <div className="chat-messages">
                {messages.length === 0 && (
                  <div style={{ textAlign:"center", padding:"40px 0", color:"#6c757d" }}>
                    <MessageCircle size={40} strokeWidth={1} style={{ marginBottom:10 }}/>
                    <p style={{ fontWeight:700 }}>No messages yet</p>
                    <p style={{ fontSize:12, marginTop:4 }}>Send a message to start the conversation</p>
                  </div>
                )}

                {messages.map(m => {
                  const isMe = m.sender_id === user?.id || m.sender_id === parseInt(user?.id)
                  return (
                    <div key={m.id} className={`msg ${isMe?"me":"them"}`}>
                      <div className="msg-bubble">{m.message}</div>
                      <div className="msg-time">
                        {m.created_at?.slice(11,16)||""}
                        {isMe && " ✓✓"}
                      </div>
                    </div>
                  )
                })}
                <div ref={endRef}/>
              </div>

              {/* Input */}
              <div className="chat-input-row">
                <input
                  className="chat-input"
                  value={text}
                  onChange={e => setText(e.target.value)}
                  onKeyDown={e => e.key==="Enter" && send()}
                  placeholder={`Message ${active.username}...`}/>
                <button className="btn btn-primary btn-sm" onClick={send} disabled={!text.trim() || sending}>
                  <Send size={13}/> {sending ? "..." : "Send"}
                </button>
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  )
}
