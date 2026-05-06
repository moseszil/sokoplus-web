import React, { useState } from "react"
import axios from "axios"
import { API } from "../../App"
import { User, Mail, Phone, Lock, UserPlus } from "lucide-react"

export default function Signup({ go }) {
  const [username, setUsername] = useState("")
  const [email,    setEmail]    = useState("")
  const [phone,    setPhone]    = useState("")
  const [password, setPassword] = useState("")
  const [role,     setRole]     = useState("buyer")
  const [loading,  setLoading]  = useState("")
  const [error,    setError]    = useState("")
  const [success,  setSuccess]  = useState("")

  const submit = async (e) => {
    e.preventDefault()
    setLoading("Creating your account..."); setError(""); setSuccess("")
    try {
      const data = new FormData()
      data.append("username", username)
      data.append("email",    email)
      data.append("phone",    phone)
      data.append("password", password)
      data.append("role",     role)
      const response = await axios.post(`${API}/signup`, data)
      setLoading("")
      setSuccess(response.data.message || "Account created!")
      setTimeout(() => go("login"), 1500)
    } catch (err) { setLoading(""); setError(err.message) }
  }

  const inputRow = (icon, label, type, placeholder, value, onChange) => (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <div style={{ position:"relative" }}>
        <div style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#6c757d" }}>
          {icon}
        </div>
        <input type={type} className="form-control" placeholder={placeholder}
          style={{ paddingLeft:36 }} value={value} onChange={onChange} required/>
      </div>
    </div>
  )

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div style={{ fontFamily:"'Righteous',cursive", fontSize:46, color:"#fff", marginBottom:8 }}>
          Soko<span style={{ color:"#00c896" }}>Plus</span>
        </div>
        <div style={{ color:"rgba(255,255,255,.6)", fontSize:15, marginBottom:28 }}>
          Join Kenya's marketplace today
        </div>
        {[["Buy fresh produce & services"],["Sell your products & skills"],["Fast M-Pesa payments"],["Real-time order tracking"],["Trusted reviews system"]].map(([tx],i) => (
          <div key={i} className="feature-row">
            <div style={{ width:8, height:8, borderRadius:"50%", background:"#00c896", flexShrink:0 }}/>
            {tx}
          </div>
        ))}
      </div>

      <div className="auth-right">
        <div style={{ width:"100%", maxWidth:370 }}>
          <div className="auth-logo">Create <span>Account</span></div>
          <div style={{ color:"#6c757d", fontSize:14, marginBottom:24 }}>Join thousands of buyers and sellers.</div>
          <div className="auth-tabs">
            <button className="auth-tab" onClick={() => go("login")}>Sign In</button>
            <button className="auth-tab active">Sign Up</button>
          </div>
          <form onSubmit={submit}>
            {error   && <div className="alert alert-error">{error}</div>}
            {loading && <div className="alert alert-loading">{loading}</div>}
            {success && <div className="alert alert-success">{success}</div>}
            {inputRow(<User size={15}/>,   "Full Name",     "text",     "John Mwangi",    username, e => setUsername(e.target.value))}
            {inputRow(<Mail size={15}/>,   "Email",         "email",    "you@email.com",  email,    e => setEmail(e.target.value))}
            {inputRow(<Phone size={15}/>,  "Phone Number",  "text",     "07xxxxxxxx",     phone,    e => setPhone(e.target.value))}
            {inputRow(<Lock size={15}/>,   "Password",      "password", "Min 8 characters", password, e => setPassword(e.target.value))}
            <div className="form-group">
      <label className="form-label">I am a</label>
      <select className="form-control" value={role} onChange={e => setRole(e.target.value)}
        style={{padding:"10px 14px",border:"2px solid #E0E7FF",borderRadius:10,fontSize:14,fontFamily:"inherit"}}>
        <option value="buyer">Buyer — I want to buy farm produce</option>
        <option value="farmer">Farmer — I sell my farm produce</option>
        <option value="expert">Expert — I provide agricultural advice</option>
        <option value="transporter">Transporter — I offer transport services</option>
        <option value="input_dealer">Input Dealer — I sell farm inputs</option>
      </select>
    </div>
    <button type="submit" className="btn btn-primary btn-full" style={{ padding:13, fontSize:15 }} disabled={!!loading}>
              <UserPlus size={16}/> Create Account
            </button>
          </form>
          <div style={{ textAlign:"center", marginTop:16, fontSize:13, color:"#6c757d", fontWeight:700 }}>
            Already have an account?{" "}
            <span style={{ color:"#4f8ef7", cursor:"pointer" }} onClick={() => go("login")}>Sign in</span>
          </div>
        </div>
      </div>
    </div>
  )
}
