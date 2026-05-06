import React, { useState } from "react"
import axios from "axios"
import { API } from "../../App"
import { Mail, Lock, LogIn } from "lucide-react"

export default function Login({ go, onLogin }) {
  const [email,    setEmail]    = useState("")
  const [password, setPassword] = useState("")
  const [loading,  setLoading]  = useState("")
  const [error,    setError]    = useState("")

  const submit = async (e) => {
    e.preventDefault()
    setLoading("Signing you in..."); setError("")
    try {
      const data = new FormData()
      data.append("email", email)
      data.append("password", password)
      const response = await axios.post(`${API}/signin`, data)
      setLoading("")
      if (response.data.user) onLogin(response.data.user)
      else setError(response.data.message || "Login failed.")
    } catch (err) { setLoading(""); setError(err.message) }
  }

  const features = [
    ["ShoppingCart", "Shop fresh produce & hire talent"],
    ["Package",      "Track orders in real time"],
    ["CreditCard",   "Pay securely via M-Pesa"],
    ["Star",         "Leave reviews for sellers"],
    ["MessageCircle","Chat directly with sellers"],
  ]

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div style={{ fontFamily:"'Righteous',cursive", fontSize:46, color:"#fff", marginBottom:8 }}>
          Soko<span style={{ color:"#00c896" }}>Garden</span>
        </div>
        <div style={{ color:"rgba(255,255,255,.6)", fontSize:15, marginBottom:28 }}>
          Kenya's Colorful Marketplace
        </div>
        {[["Buy","Shop fresh produce & hire talent"],["Deliver","Track orders in real time"],["Pay","Pay securely via M-Pesa"],["Rate","Leave reviews for sellers"],["Chat","Chat directly with sellers"]].map(([ic,tx],i) => (
          <div key={i} className="feature-row">
            <div style={{ width:36, height:36, borderRadius:10, background:"rgba(0,200,150,.2)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <span style={{ color:"#00c896", fontSize:16, fontWeight:900 }}>{ic[0]}</span>
            </div>
            {tx}
          </div>
        ))}
      </div>

      <div className="auth-right">
        <div style={{ width:"100%", maxWidth:370 }}>
          <div className="auth-logo">Soko<span>Garden</span></div>
          <div style={{ color:"#6c757d", fontSize:14, marginBottom:24 }}>Welcome back! Sign in to continue.</div>
          <div className="auth-tabs">
            <button className="auth-tab active">Sign In</button>
            <button className="auth-tab" onClick={() => go("signup")}>Sign Up</button>
          </div>
          <form onSubmit={submit}>
            {error   && <div className="alert alert-error">{error}</div>}
            {loading && <div className="alert alert-loading">{loading}</div>}
            <div className="form-group">
              <label className="form-label">Email</label>
              <div style={{ position:"relative" }}>
                <Mail size={15} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#6c757d" }}/>
                <input type="email" className="form-control" placeholder="you@email.com"
                  style={{ paddingLeft:36 }} value={email} onChange={e => setEmail(e.target.value)} required/>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position:"relative" }}>
                <Lock size={15} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#6c757d" }}/>
                <input type="password" className="form-control" placeholder="••••••••"
                  style={{ paddingLeft:36 }} value={password} onChange={e => setPassword(e.target.value)} required/>
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-full" style={{ padding:13, fontSize:15 }} disabled={!!loading}>
              <LogIn size={16}/> Sign In
            </button>
          </form>
          <div style={{ textAlign:"center", marginTop:16, fontSize:13, color:"#6c757d", fontWeight:700 }}>
            No account?{" "}
            <span style={{ color:"#4f8ef7", cursor:"pointer" }} onClick={() => go("signup")}>Sign up free</span>
          </div>
        </div>
      </div>
    </div>
  )
}
