import React, { useState, useEffect } from "react"
import axios from "axios"
import { API, BASE_URL } from "../App"
import { User, Mail, Phone, MapPin, Globe, Facebook, Instagram, Twitter, Camera, Save, Lock, ShieldCheck } from "lucide-react"

export default function Profile({ user, toast }) {
  const [profile,   setProfile]   = useState(null)
  const [bio,       setBio]       = useState("")
  const [location,  setLocation]  = useState("")
  const [website,   setWebsite]   = useState("")
  const [facebook,  setFacebook]  = useState("")
  const [instagram, setInstagram] = useState("")
  const [twitter,   setTwitter]   = useState("")
  const [photo,     setPhoto]     = useState(null)
  const [preview,   setPreview]   = useState(null)
  const [loading,   setLoading]   = useState("")
  const [saving,    setSaving]    = useState("")
  const [error,     setError]     = useState("")
  const [success,   setSuccess]   = useState("")

  useEffect(() => { loadProfile() }, [])

  const loadProfile = async () => {
    setLoading("Loading profile...")
    try {
      const r = await axios.get(`${API}/get_profile?user_id=${user?.id}`)
      const p = r.data
      setProfile(p)
      setBio(p.bio       || "")
      setLocation(p.location  || "")
      setWebsite(p.website   || "")
      setFacebook(p.facebook  || "")
      setInstagram(p.instagram || "")
      setTwitter(p.twitter   || "")
      setPreview(p.profile_photo ? `${BASE_URL}/static/images/${p.profile_photo}` : null)
      setLoading("")
    } catch (err) { setLoading(""); setError(err.message) }
  }

  const handlePhoto = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setPhoto(file)
    setPreview(URL.createObjectURL(file))
  }

  const submit = async (e) => {
    e.preventDefault()
    setSaving("Saving..."); setError(""); setSuccess("")
    try {
      const data = new FormData()
      data.append("user_id",   user?.id)
      data.append("bio",       bio)
      data.append("location",  location)
      data.append("website",   website)
      data.append("facebook",  facebook)
      data.append("instagram", instagram)
      data.append("twitter",   twitter)
      if (photo) data.append("profile_photo", photo)
      await axios.post(`${API}/update_profile`, data)
      setSaving("")
      setSuccess("Profile updated successfully!")
      toast("Profile updated!")
      loadProfile()
    } catch (err) { setSaving(""); setError(err.message) }
  }

  const ROLE_GRAD = {
    admin:  "linear-gradient(135deg,#845ef7,#f72585)",
    seller: "linear-gradient(135deg,#ff7043,#ffd166)",
    user:   "linear-gradient(135deg,#00c896,#4f8ef7)",
  }

  return (
    <div className="fade-in">
      <h2 className="page-title">My <span>Profile</span></h2>
      {error   && <div className="alert alert-error">{error}</div>}
      {loading && <div className="alert alert-loading">{loading}</div>}

      <div className="grid-2" style={{ alignItems:"flex-start" }}>

        {/* ── Left: photo + locked info ── */}
        <div>

          {/* Profile photo card */}
          <div className="card" style={{ textAlign:"center", marginBottom:18 }}>
            <div style={{ position:"relative", width:110, height:110, margin:"0 auto 16px" }}>
              {preview
                ? <img src={preview} alt="profile" style={{ width:110, height:110, borderRadius:"50%", objectFit:"cover", border:"4px solid #e0e7ff" }}/>
                : <div style={{ width:110, height:110, borderRadius:"50%", background:ROLE_GRAD[profile?.role]||ROLE_GRAD.user, display:"flex", alignItems:"center", justifyContent:"center", fontSize:40, fontWeight:900, color:"#fff", border:"4px solid #e0e7ff" }}>
                    {profile?.username?.[0]?.toUpperCase()}
                  </div>
              }
              {/* Camera button overlay */}
              <label style={{ position:"absolute", bottom:0, right:0, width:32, height:32, borderRadius:"50%", background:"linear-gradient(135deg,#00c896,#4f8ef7)", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", boxShadow:"0 2px 8px rgba(0,0,0,.2)" }}>
                <Camera size={15} color="#fff"/>
                <input type="file" accept="image/*" style={{ display:"none" }} onChange={handlePhoto}/>
              </label>
            </div>
            <div style={{ fontFamily:"'Righteous',cursive", fontSize:20, color:"#1a1a2e" }}>{profile?.username}</div>
            <span style={{ display:"inline-block", marginTop:6 }} className={`badge ${profile?.role==="admin"?"badge-purple":profile?.role==="seller"?"badge-orange":"badge-blue"}`}>
              {profile?.role}
            </span>
            <div style={{ fontSize:12, color:"#6c757d", marginTop:8 }}>
              Member since {profile?.created_at?.slice(0,10)||"—"}
            </div>
          </div>

          {/* Locked fields */}
          <div className="card" style={{ background:"#f8faff", border:"1.5px solid #e0e7ff" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, fontWeight:900, fontSize:14, marginBottom:14, color:"#6c757d" }}>
              <ShieldCheck size={16} color="#6c757d"/> Account Info
              <span style={{ fontSize:11, background:"#e0e7ff", color:"#6c757d", padding:"2px 8px", borderRadius:20, marginLeft:"auto" }}>Read only</span>
            </div>

            {[
              [<User size={14}/>,  "Full Name",    profile?.username],
              [<Mail size={14}/>,  "Email",        profile?.email],
              [<Phone size={14}/>, "Phone",        profile?.phone||"—"],
            ].map(([Icon, label, value], i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom: i < 2 ? "1px solid #e0e7ff" : "none" }}>
                <div style={{ width:32, height:32, borderRadius:8, background:"#e0e7ff", display:"flex", alignItems:"center", justifyContent:"center", color:"#6c757d", flexShrink:0 }}>
                  {Icon}
                </div>
                <div>
                  <div style={{ fontSize:10, color:"#6c757d", fontWeight:800, textTransform:"uppercase", letterSpacing:.8 }}>{label}</div>
                  <div style={{ fontSize:14, fontWeight:700, marginTop:1 }}>{value}</div>
                </div>
                <Lock size={12} color="#c0c8d8" style={{ marginLeft:"auto" }}/>
              </div>
            ))}

            <div style={{ marginTop:12, padding:"10px 12px", background:"#e0e7ff", borderRadius:10, fontSize:12, color:"#6c757d", fontWeight:700 }}>
              Name, email and phone cannot be changed. Contact support if needed.
            </div>
          </div>
        </div>

        {/* ── Right: editable fields ── */}
        <div className="card">
          <div style={{ display:"flex", alignItems:"center", gap:8, fontWeight:900, fontSize:15, marginBottom:18 }}>
            <User size={16} color="#4f8ef7"/> Edit Profile
          </div>

          <form onSubmit={submit}>
            {success && <div className="alert alert-success">{success}</div>}
            {saving  && <div className="alert alert-loading">{saving}</div>}

            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea className="form-control" style={{ minHeight:90 }}
                placeholder="Tell buyers and sellers a bit about yourself..."
                value={bio} onChange={e => setBio(e.target.value)}/>
            </div>

            <div className="form-group">
              <label className="form-label">Location</label>
              <div style={{ position:"relative" }}>
                <MapPin size={14} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#6c757d" }}/>
                <input type="text" className="form-control" style={{ paddingLeft:36 }}
                  placeholder="e.g. Nairobi, Kenya"
                  value={location} onChange={e => setLocation(e.target.value)}/>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Website</label>
              <div style={{ position:"relative" }}>
                <Globe size={14} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#6c757d" }}/>
                <input type="url" className="form-control" style={{ paddingLeft:36 }}
                  placeholder="https://yourwebsite.com"
                  value={website} onChange={e => setWebsite(e.target.value)}/>
              </div>
            </div>

            <div style={{ fontWeight:900, fontSize:13, color:"#6c757d", marginBottom:12, marginTop:4 }}>Social Links</div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Facebook</label>
                <div style={{ position:"relative" }}>
                  <Facebook size={14} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#6c757d" }}/>
                  <input type="text" className="form-control" style={{ paddingLeft:36 }}
                    placeholder="facebook.com/yourpage"
                    value={facebook} onChange={e => setFacebook(e.target.value)}/>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Instagram</label>
                <div style={{ position:"relative" }}>
                  <Instagram size={14} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#6c757d" }}/>
                  <input type="text" className="form-control" style={{ paddingLeft:36 }}
                    placeholder="@yourhandle"
                    value={instagram} onChange={e => setInstagram(e.target.value)}/>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Twitter / X</label>
              <div style={{ position:"relative" }}>
                <Twitter size={14} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#6c757d" }}/>
                <input type="text" className="form-control" style={{ paddingLeft:36 }}
                  placeholder="@yourhandle"
                  value={twitter} onChange={e => setTwitter(e.target.value)}/>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full" style={{ padding:12, fontSize:14 }} disabled={!!saving}>
              <Save size={15}/> Save Profile
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}
