import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { Search, Users, Trash2 } from "lucide-react"

export default function ManageUsers({ toast }) {
  const [users,   setUsers]   = useState([])
  const [search,  setSearch]  = useState("")
  const [loading, setLoading] = useState("")
  const [error,   setError]   = useState("")

  useEffect(() => { loadUsers() }, [])
  const loadUsers = async () => {
    setLoading("Loading users...")
    try { const r = await axios.get(`${API}/get_users`); setUsers(r.data); setLoading("") }
    catch (err) { setLoading(""); setError(err.message) }
  }
  const removeUser = async (user_id) => {
    if (!confirm("Remove this user?")) return
    try {
      const data = new FormData(); data.append("user_id", user_id)
      await axios.post(`${API}/delete_user`, data)
      toast("User removed"); loadUsers()
    } catch (err) { toast("Error: " + err.message) }
  }

  const ROLE_GRAD  = { admin:"linear-gradient(135deg,#845ef7,#f72585)", seller:"linear-gradient(135deg,#ff7043,#ffd166)", user:"linear-gradient(135deg,#00c896,#4f8ef7)" }
  const ROLE_BADGE = { admin:"badge-purple", seller:"badge-orange", user:"badge-blue" }
  const filtered   = users.filter(u => u.username?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="fade-in">
      <div className="topbar">
        <h2 className="page-title" style={{ margin:0 }}>Manage <span>Users</span></h2>
        <div className="search-box">
          <Search size={15} color="#6c757d"/>
          <input placeholder="Search name or email..." value={search} onChange={e => setSearch(e.target.value)}/>
        </div>
      </div>
      {error   && <div className="alert alert-error">{error}</div>}
      {loading && <div className="alert alert-loading">{loading}</div>}
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>User</th><th>Phone</th><th>Role</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id}>
                  <td style={{ fontWeight:900, color:"#6c757d" }}>#{u.id}</td>
                  <td>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <div className="avatar" style={{ width:32, height:32, background:ROLE_GRAD[u.role]||ROLE_GRAD.user, fontSize:13 }}>{u.username?.[0]?.toUpperCase()}</div>
                      <div><div style={{ fontWeight:800 }}>{u.username}</div><div style={{ fontSize:11, color:"#6c757d" }}>{u.email}</div></div>
                    </div>
                  </td>
                  <td style={{ color:"#6c757d", fontSize:12 }}>{u.phone||"—"}</td>
                  <td><span className={`badge ${ROLE_BADGE[u.role]||"badge-blue"}`}>{u.role}</span></td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => removeUser(u.id)}>
                      <Trash2 size={13}/> Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && !loading && <div className="empty-state" style={{ padding:"30px 0" }}><p>No users found</p></div>}
        </div>
      </div>
    </div>
  )
}
