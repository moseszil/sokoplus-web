import React, { useState, useEffect } from "react"
import axios from "axios"
import { API } from "../../App"
import { Calendar, Search } from "lucide-react"

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
const CUR_MONTH = new Date().getMonth()

export default function CropCalendar({ toast }) {
  const [crops,   setCrops]   = useState([])
  const [search,  setSearch]  = useState("")
  const [loading, setLoading] = useState("")

  useEffect(() => { loadCalendar() }, [])

  const loadCalendar = async () => {
    setLoading("Loading...")
    try {
      const r = await axios.get(`${API}/get_crop_calendar`)
      setCrops(r.data || [])
      setLoading("")
    } catch { setLoading("") }
  }

  const filtered = crops.filter(c => c.crop_name.toLowerCase().includes(search.toLowerCase()))

  const isPlantMonth   = (months) => months?.split(",").some(m => MONTHS.indexOf(m.trim().slice(0,3)) === CUR_MONTH)
  const isHarvestMonth = (months) => months?.split(",").some(m => MONTHS.indexOf(m.trim().slice(0,3)) === CUR_MONTH)

  return (
    <div className="fade-in">
      <h2 className="page-title">Crop <span>Calendar</span></h2>

      <div style={{ display:"flex", alignItems:"center", gap:8, background:"#fff", border:"2px solid #e0e7ff", borderRadius:12, padding:"10px 14px", marginBottom:16 }}>
        <Search size={15} color="#6c757d"/>
        <input placeholder="Search crop..." value={search} onChange={e => setSearch(e.target.value)}
          style={{ border:"none", outline:"none", fontSize:14, flex:1 }}/>
      </div>

      <div className="card" style={{ marginBottom:16, background:"linear-gradient(135deg,#1a1a2e,#0f3460)", color:"#fff" }}>
        <div style={{ fontWeight:800, fontSize:14, marginBottom:8 }}>Current Month: {MONTHS[CUR_MONTH]}</div>
        <div style={{ fontSize:12, opacity:.7 }}>Green = Plant now &nbsp;·&nbsp; Yellow = Harvest now &nbsp;·&nbsp; Grey = Not in season</div>
      </div>

      {loading && <div className="alert alert-loading">{loading}</div>}

      {filtered.map(c => {
        const plant   = isPlantMonth(c.plant_months)
        const harvest = isHarvestMonth(c.harvest_months)
        return (
          <div key={c.id} className="card" style={{ marginBottom:10, borderLeft:`4px solid ${harvest?"#ffd166":plant?"#00c896":"#e0e7ff"}` }}>
            <div style={{ display:"flex", justify:"space-between", alignItems:"flex-start" }}>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
                  <div style={{ fontWeight:900, fontSize:17, color:"#1a1a2e" }}>{c.crop_name}</div>
                  {plant   && <span className="badge badge-green" style={{ fontSize:10 }}>🌱 Plant Now</span>}
                  {harvest && <span className="badge badge-yellow" style={{ fontSize:10 }}>🌾 Harvest Now</span>}
                  {c.duration_days && <span style={{ fontSize:11, color:"#6c757d" }}>{c.duration_days} days</span>}
                </div>
                <div style={{ display:"flex", gap:20, marginBottom:10, flexWrap:"wrap" }}>
                  <div>
                    <div style={{ fontSize:10, fontWeight:800, color:"#6c757d", textTransform:"uppercase", letterSpacing:.8, marginBottom:4 }}>Plant</div>
                    <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
                      {MONTHS.map((m, i) => {
                        const isPlant = c.plant_months?.split(",").some(pm => pm.trim().slice(0,3) === m)
                        return <div key={m} style={{ width:28, height:24, borderRadius:6, background:isPlant?"#00c896":"#f0f4ff", color:isPlant?"#fff":"#6c757d", fontSize:9, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center" }}>{m}</div>
                      })}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize:10, fontWeight:800, color:"#6c757d", textTransform:"uppercase", letterSpacing:.8, marginBottom:4 }}>Harvest</div>
                    <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
                      {MONTHS.map((m, i) => {
                        const isHarvest = c.harvest_months?.split(",").some(hm => hm.trim().slice(0,3) === m)
                        return <div key={m} style={{ width:28, height:24, borderRadius:6, background:isHarvest?"#ffd166":"#f0f4ff", color:isHarvest?"#1a1a2e":"#6c757d", fontSize:9, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center" }}>{m}</div>
                      })}
                    </div>
                  </div>
                </div>
                {c.tips && <div style={{ fontSize:12, color:"#6c757d", background:"#f8faff", borderRadius:8, padding:"8px 12px", lineHeight:1.7 }}>💡 {c.tips}</div>}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
