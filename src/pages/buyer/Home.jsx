import React, { useState, useEffect } from "react"
import axios from "axios"
import { API, BASE_URL } from "../../App"
import { Search, ShoppingCart, Package, Star } from "lucide-react"
import HighlightsCarousel from "../../components/carousel"

export default function Home({ go, cart, toast }) {
  const [products, setProducts] = useState([])
  const [services, setServices] = useState([])
  const [tab,      setTab]      = useState("products")
  const [search,   setSearch]   = useState("")
  const [cat,      setCat]      = useState("All")
  const [loading,  setLoading]  = useState("")
  const [error,    setError]    = useState("")

  useEffect(() => { loadProducts(); loadServices() }, [])

  const loadProducts = async () => {
    setLoading("Loading products...")
    try { const r = await axios.get(`${API}/get_products`); setProducts(r.data); setLoading("") }
    catch (err) { setError(err.message); setLoading("") }
  }

  const loadServices = async () => {
    try { const r = await axios.get(`${API}/get_services`); setServices(r.data) }
    catch (err) { setError(err.message) }
  }

  const CATS = ["All","Vegetables","Fruits","Grains","Meat","Dairy","Flowers"]
  const CAT_COLORS = { Design:"#f72585", Coding:"#4f8ef7", Writing:"#ff7043", Marketing:"#00c896", Video:"#f72585", Music:"#845ef7" }
  const SVC_ICONS  = { Design:"D", Coding:"C", Writing:"W", Marketing:"M", Video:"V", Music:"Mu" }

  const filteredProducts = products.filter(p =>
    p.product_name?.toLowerCase().includes(search.toLowerCase()) &&
    (cat === "All" || p.category?.includes(cat))
  )
  const filteredServices = services.filter(s =>
    s.title?.toLowerCase().includes(search.toLowerCase())
  )
  // trial carousel
  
  // end of trial carousel

  return (
    <div className="fade-in">
      {/* Hero */}
      <div className="card" style={{ background:"linear-gradient(135deg,#1a1a2e,#0f3460)", border:"none", color:"#fff", padding:28, marginBottom:20 }}>
        <div style={{ fontFamily:"'Righteous',cursive", fontSize:30, marginBottom:6 }}>Fresh from the Farm</div>
        <div style={{ opacity:.8, fontSize:14, marginBottom:16 }}>Shop fresh produce and hire talented freelancers — all in one marketplace.</div>
        <div style={{ display:"flex", alignItems:"center", gap:10, background:"rgba(255,255,255,.1)", borderRadius:12, padding:"10px 16px", maxWidth:400 }}>
          <Search size={16} style={{ color:"rgba(255,255,255,.7)", flexShrink:0 }}/>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products or services..."
            style={{ background:"none", border:"none", outline:"none", color:"#fff", fontSize:14, flex:1, fontFamily:"'Nunito',sans-serif" }}/>
        </div>
      </div>
      
{/* Visuals (carousel) */}
<div style={{ marginBottom: 40 }}>
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 10px' }}>
    <h2 style={{ fontFamily: "'Righteous',cursive", fontSize: 24, color: "#1a1a2e" }}>
      Market Insights
    </h2>
    <span style={{ fontSize: 12, color: "#6c757d", fontWeight: 700 }}>Swipe for more →</span>
  </div>
  
  <HighlightsCarousel />
</div>
{/* Visuals(carousel) */}


      {/* Tabs */}
      <div style={{ display:"flex", gap:4, background:"#f0f4ff", borderRadius:12, padding:4, marginBottom:16, width:"fit-content" }}>
        {[["products","Products"],["services","Services"]].map(([t,l]) => (
          <button key={t} onClick={() => setTab(t)} style={{ display:"flex", alignItems:"center", gap:6, padding:"8px 18px", borderRadius:9, fontWeight:800, fontSize:13, cursor:"pointer", border:"none", background:tab===t?"#fff":"transparent", color:tab===t?"#1a1a2e":"#6c757d", fontFamily:"'Nunito',sans-serif" }}>
            {t === "products" ? <Package size={14}/> : <Star size={14}/>} {l}
          </button>
        ))}
      </div>

      {error   && <div className="alert alert-error">{error}</div>}
      {loading && <div className="alert alert-loading">{loading}</div>}

      {/* Category pills */}
      {tab === "products" && (
        <div className="pill-row">
          {CATS.map(c => <button key={c} className={`pill ${cat===c?"active":""}`} onClick={() => setCat(c)}>{c}</button>)}
        </div>
      )}

      {/* Products */}
      {tab === "products" && (
        <>
          {filteredProducts.length === 0 && !loading && <div className="empty-state"><div className="icon"><Package size={48} strokeWidth={1}/></div><p>No products found</p></div>}
          <div className="grid-auto">
            {filteredProducts.map(p => (
              <div key={p.id} className="product-card">
                <div className="product-card-img">
                  {p.product_photo
                    ? <img src={`${BASE_URL}/static/images/${p.product_photo}`} alt={p.product_name}
                        onError={e => { e.target.style.display="none"; e.target.nextSibling.style.display="flex" }}/>
                    : null}
                  <span style={{ display:p.product_photo?"none":"flex", alignItems:"center", justifyContent:"center", width:"100%", height:"100%" }}>
                    <Package size={48} strokeWidth={1} color="#a0aec0"/>
                  </span>
                </div>
                <div className="product-card-body">
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:4 }}>
                    <div className="product-card-name" onClick={() => go("product-detail", { product: p })} style={{ cursor:"pointer" }}>{p.product_name}</div>
                    {p.category && <span className="badge badge-green" style={{ fontSize:10 }}>{p.category.split(" ")[0]}</span>}
                  </div>
                  <div className="product-card-desc">{p.product_description}</div>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                    <div className="product-card-price">KES {parseFloat(p.product_cost||0).toLocaleString()}</div>
                  </div>
                  <button className="btn btn-primary btn-full" onClick={() => { cart.add(p); toast("Added to cart") }}>
                    <ShoppingCart size={14}/> Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Services */}
      {tab === "services" && (
        <>
          {filteredServices.length === 0 && <div className="empty-state"><div className="icon"><Star size={48} strokeWidth={1}/></div><p>No services found</p></div>}
          <div className="grid-auto">
            {filteredServices.map(s => (
              <div key={s.id} className="service-card">
                <div className="service-card-top" style={{ background:CAT_COLORS[s.category]||"#4f8ef7" }}/>
                <div style={{ width:46, height:46, borderRadius:12, background:"#f0f4ff", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:12 }}>
                  <Star size={22} color={CAT_COLORS[s.category]||"#4f8ef7"}/>
                </div>
                <div style={{ fontWeight:900, fontSize:15, marginBottom:4 }}>{s.title}</div>
                {s.category && <span className="badge badge-blue" style={{ fontSize:10, marginBottom:8, display:"inline-block" }}>{s.category}</span>}
                <div style={{ fontSize:12, color:"#6c757d", marginBottom:14, lineHeight:1.6 }}>{s.description}</div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div style={{ fontSize:20, fontWeight:900, color:CAT_COLORS[s.category]||"#4f8ef7" }}>KES {parseFloat(s.price||0).toLocaleString()}</div>
                  <button className="btn btn-primary btn-sm" onClick={() => toast(`Request sent for: ${s.title}`)}>Hire</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
