import React, { useState } from "react"
import axios from "axios"
import { API } from "../../App"
import { Calculator, TrendingUp, TrendingDown } from "lucide-react"

export default function ProfitCalculator({ toast }) {
  const [form,   setForm]   = useState({ crop:"Tomatoes", area_acres:"1", seed_cost:"", fertilizer_cost:"", pesticide_cost:"", labour_cost:"", other_cost:"", yield_kg:"" })
  const [result, setResult] = useState(null)
  const [loading,setLoading]= useState("")

  const CROPS = ["Tomatoes","Maize","Beans","Potatoes","Sukuma Wiki","Onions","Carrots","Cabbage"]

  const calculate = async (e) => {
    e.preventDefault()
    setLoading("Calculating...")
    try {
      const r = await axios.post(`${API}/calculate_profit`, new URLSearchParams(form))
      setResult(r.data)
      setLoading("")
    } catch (e) { setLoading(""); toast("Error: " + e.message) }
  }

  const f = (n) => `KES ${parseFloat(n||0).toLocaleString()}`

  return (
    <div className="fade-in">
      <h2 className="page-title">Farm Profit <span>Calculator</span></h2>

      <div className="grid-2" style={{ alignItems:"flex-start" }}>
        <div className="card">
          <div style={{ fontWeight:900, fontSize:15, marginBottom:16, display:"flex", alignItems:"center", gap:8 }}>
            <Calculator size={16} color="#4f8ef7"/> Enter Your Costs
          </div>
          <form onSubmit={calculate}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Crop</label>
                <select className="form-control" value={form.crop} onChange={e => setForm(f => ({...f, crop:e.target.value}))}>
                  {CROPS.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Farm Size (acres)</label>
                <input className="form-control" type="number" step="0.1" value={form.area_acres} onChange={e => setForm(f => ({...f, area_acres:e.target.value}))}/>
              </div>
            </div>
            {[["seed_cost","Seed Cost (KES)"],["fertilizer_cost","Fertilizer Cost (KES)"],["pesticide_cost","Pesticide/Chemical Cost (KES)"],["labour_cost","Labour Cost (KES)"],["other_cost","Other Costs (KES)"]].map(([key, label]) => (
              <div key={key} className="form-group">
                <label className="form-label">{label}</label>
                <input className="form-control" type="number" placeholder="0" value={form[key]} onChange={e => setForm(f => ({...f, [key]:e.target.value}))}/>
              </div>
            ))}
            <div className="form-group">
              <label className="form-label">Expected Yield (kg)</label>
              <input className="form-control" type="number" placeholder="e.g. 500" value={form.yield_kg} onChange={e => setForm(f => ({...f, yield_kg:e.target.value}))}/>
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={!!loading}>{loading || "Calculate Profit"}</button>
          </form>
        </div>

        {result && (
          <div>
            <div className="card" style={{ background: result.net_profit >= 0 ? "linear-gradient(135deg,#00c896,#4f8ef7)" : "linear-gradient(135deg,#ef4444,#f72585)", color:"#fff", marginBottom:12 }}>
              <div style={{ fontSize:14, opacity:.85, marginBottom:4 }}>Net Profit</div>
              <div style={{ fontFamily:"'Righteous',cursive", fontSize:36 }}>{f(result.net_profit)}</div>
              <div style={{ fontSize:13, opacity:.8, marginTop:4, display:"flex", alignItems:"center", gap:6 }}>
                {result.net_profit >= 0 ? <TrendingUp size={16}/> : <TrendingDown size={16}/>}
                ROI: {result.roi_percent}%
              </div>
            </div>

            {[
              ["Total Costs",      f(result.total_cost),    "#ef4444"],
              ["Gross Revenue",    f(result.gross_revenue), "#4f8ef7"],
              ["Price per kg",     f(result.price_per_kg),  "#00c896"],
              ["Break-even (kg)",  `${result.break_even_kg} kg`, "#ffd166"],
            ].map(([label, value, color]) => (
              <div key={label} className="card" style={{ marginBottom:8, display:"flex", justifyContent:"space-between", alignItems:"center", padding:"14px 16px" }}>
                <span style={{ fontWeight:700, color:"#6c757d" }}>{label}</span>
                <span style={{ fontWeight:900, color }}>{value}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
