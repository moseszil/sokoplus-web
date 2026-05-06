import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { TrendingUp, TrendingDown, Calendar, DollarSign, ShoppingCart, Users, Package } from "lucide-react"

export default function Reports() {
  const [stats,   setStats]   = useState(null)
  const [period,  setPeriod]  = useState("week")
  const [loading, setLoading] = useState("")
  const [error,   setError]   = useState("")

  useEffect(() => { loadStats() }, [period])

  const loadStats = async () => {
    setLoading("Loading reports...")
    try {
      const r = await axios.get(`${API}/get_reports?period=${period}`)
      setStats(r.data)
      setLoading("")
    } catch (err) { setLoading(""); setError(err.message) }
  }

  const PERIODS = [["today","Today"],["week","This Week"],["month","This Month"],["year","This Year"]]

  return (
    <div className="fade-in">
      <div className="topbar">
        <h2 className="page-title" style={{ margin:0 }}>Sales <span>Reports</span></h2>
        <div style={{ display:"flex", gap:6 }}>
          {PERIODS.map(([val,label]) => (
            <button key={val} className={`btn btn-sm ${period===val?"btn-primary":"btn-ghost"}`} onClick={() => setPeriod(val)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {error   && <div className="alert alert-error">{error}</div>}
      {loading && <div className="alert alert-loading">{loading}</div>}

      {stats && (
        <>
          <div className="stats-row" style={{ marginBottom:22 }}>
            {[
              { Icon:DollarSign,   value:`KES ${(stats.revenue||0).toLocaleString()}`,    label:"Revenue",        bg:"linear-gradient(135deg,#00c896,#4f8ef7)", change: stats.revenue_change },
              { Icon:ShoppingCart, value:stats.orders||0,                                 label:"Orders",         bg:"linear-gradient(135deg,#4f8ef7,#845ef7)", change: stats.orders_change  },
              { Icon:Users,        value:stats.new_users||0,                              label:"New Users",      bg:"linear-gradient(135deg,#ff7043,#f72585)", change: stats.users_change   },
              { Icon:Package,      value:stats.products_sold||0,                          label:"Items Sold",     bg:"linear-gradient(135deg,#ffd166,#ff7043)", change: stats.items_change   },
            ].map((c,i) => (
              <div key={i} className="stat-card" style={{ background:c.bg }}>
                <c.Icon size={26} style={{ marginBottom:10 }}/>
                <div className="stat-value">{c.value}</div>
                <div className="stat-label">{c.label}</div>
                {c.change != null && (
                  <div style={{ display:"flex", alignItems:"center", gap:4, fontSize:11, marginTop:6, opacity:.85 }}>
                    {c.change >= 0 ? <TrendingUp size={12}/> : <TrendingDown size={12}/>}
                    {Math.abs(c.change)}% vs last period
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Orders per day */}
          {(stats.daily||[]).length > 0 && (
            <div className="card" style={{ marginBottom:18 }}>
              <div style={{ display:"flex", alignItems:"center", gap:8, fontWeight:900, fontSize:15, marginBottom:16 }}>
                <Calendar size={16} color="#4f8ef7"/> Orders Over Time
              </div>
              <div style={{ display:"flex", alignItems:"flex-end", gap:6, height:120 }}>
                {stats.daily.map((d,i) => {
                  const max = Math.max(...stats.daily.map(x => x.count), 1)
                  const h   = Math.max((d.count/max)*100, 4)
                  return (
                    <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
                      <div style={{ fontSize:10, fontWeight:800, color:"#4f8ef7" }}>{d.count}</div>
                      <div style={{ width:"100%", height:`${h}px`, background:"linear-gradient(180deg,#4f8ef7,#00c896)", borderRadius:"6px 6px 0 0" }}/>
                      <div style={{ fontSize:9, color:"#6c757d", fontWeight:700, textAlign:"center" }}>{d.date?.slice(5)||d.date}</div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Top products */}
          {(stats.top_products||[]).length > 0 && (
            <div className="card">
              <div style={{ display:"flex", alignItems:"center", gap:8, fontWeight:900, fontSize:15, marginBottom:14 }}>
                <Package size={16} color="#4f8ef7"/> Top Products This Period
              </div>
              {stats.top_products.map((p,i) => {
                const max = Math.max(...stats.top_products.map(x => x.sales), 1)
                return (
                  <div key={i} style={{ marginBottom:12 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, fontWeight:700, marginBottom:4 }}>
                      <span>{i+1}. {p.name}</span>
                      <span style={{ color:"#00c896" }}>{p.sales} sold</span>
                    </div>
                    <div style={{ height:7, background:"#f0f4ff", borderRadius:10, overflow:"hidden" }}>
                      <div style={{ height:"100%", width:`${(p.sales/max)*100}%`, background:"linear-gradient(90deg,#00c896,#4f8ef7)", borderRadius:10 }}/>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {stats.orders === 0 && stats.revenue === 0 && (
            <div className="empty-state">
              <div className="icon"><TrendingUp size={48} strokeWidth={1} color="#6c757d"/></div>
              <p>No data for this period yet</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
