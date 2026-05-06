import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { TrendingUp, RefreshCw } from "lucide-react"

export default function MarketPrices({ user, toast }) {
  const [prices,  setPrices]  = useState([])
  const [loading, setLoading] = useState("")

  useEffect(() => { loadPrices() }, [])

  const loadPrices = async () => {
    setLoading("Loading prices...")
    try {
      const r = await axios.get(`${API}/get_market_prices`)
      setPrices(r.data || [])
      setLoading("")
    } catch { setLoading("") }
  }

  return (
    <div className="fade-in">
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
        <h2 className="page-title" style={{ margin:0 }}>Market <span>Prices</span></h2>
        <button className="btn btn-ghost btn-sm" onClick={loadPrices}><RefreshCw size={13}/> Refresh</button>
      </div>

      <div className="card" style={{ background:"linear-gradient(135deg,#1a1a2e,#0f3460)", color:"#fff", marginBottom:16, padding:"16px 20px" }}>
        <div style={{ fontWeight:800, fontSize:14 }}>Current Nairobi Wholesale & Retail Prices</div>
        <div style={{ fontSize:12, opacity:.7, marginTop:4 }}>Updated regularly. Use these to price your produce fairly.</div>
      </div>

      {loading && <div className="alert alert-loading">{loading}</div>}

      <div className="card" style={{ padding:0, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr>
              <th style={{ padding:"12px 16px", textAlign:"left", fontSize:11, textTransform:"uppercase", letterSpacing:.8, color:"#6c757d", fontWeight:800, background:"#f8faff" }}>Produce</th>
              <th style={{ padding:"12px 16px", textAlign:"left", fontSize:11, textTransform:"uppercase", letterSpacing:.8, color:"#6c757d", fontWeight:800, background:"#f8faff" }}>Unit</th>
              <th style={{ padding:"12px 16px", textAlign:"right", fontSize:11, textTransform:"uppercase", letterSpacing:.8, color:"#4f8ef7", fontWeight:800, background:"#f8faff" }}>Wholesale</th>
              <th style={{ padding:"12px 16px", textAlign:"right", fontSize:11, textTransform:"uppercase", letterSpacing:.8, color:"#00c896", fontWeight:800, background:"#f8faff" }}>Retail</th>
            </tr>
          </thead>
          <tbody>
            {prices.map((p, i) => (
              <tr key={p.id} style={{ borderTop:"1px solid #e0e7ff", background: i%2===0?"#fff":"#fafbff" }}>
                <td style={{ padding:"12px 16px", fontWeight:700, color:"#1a1a2e" }}>{p.product_name}</td>
                <td style={{ padding:"12px 16px", fontSize:12, color:"#6c757d" }}>per {p.unit}</td>
                <td style={{ padding:"12px 16px", textAlign:"right", fontWeight:800, color:"#4f8ef7" }}>KES {p.wholesale}</td>
                <td style={{ padding:"12px 16px", textAlign:"right", fontWeight:900, color:"#00c896" }}>KES {p.retail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
