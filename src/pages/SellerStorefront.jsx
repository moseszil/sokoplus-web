import React, { useState, useEffect } from "react"
import axios from "axios"
import { API, BASE_URL } from "../App"
import { ArrowLeft, Package, Star, MapPin, Globe, Facebook, Instagram, Twitter, ShoppingCart } from "lucide-react"

export default function SellerStorefront({ pageData, go, cart, toast }) {
  const seller_id = pageData?.seller_id
  const [seller,   setSeller]   = useState(null)
  const [products, setProducts] = useState([])
  const [services, setServices] = useState([])
  const [tab,      setTab]      = useState("products")
  const [loading,  setLoading]  = useState("")
  const [error,    setError]    = useState("")

  useEffect(() => {
    if (!seller_id) { go("home"); return }
    loadAll()
  }, [seller_id])

  const loadAll = async () => {
    setLoading("Loading store...")
    try {
      const [profileRes, productsRes, servicesRes] = await Promise.all([
        axios.get(`${API}/get_profile?user_id=${seller_id}`),
        axios.get(`${API}/get_products`),
        axios.get(`${API}/get_seller_services?seller_id=${seller_id}`),
      ])
      setSeller(profileRes.data)
      // filter products by this seller
      setProducts((productsRes.data||[]).filter(p => p.seller_id === seller_id || p.seller_id === parseInt(seller_id)))
      setServices(servicesRes.data || [])
      setLoading("")
    } catch (err) { setLoading(""); setError(err.message) }
  }

  if (!seller && !loading) return (
    <div className="fade-in">
      <button className="btn btn-ghost btn-sm" onClick={() => go("home")}><ArrowLeft size={14}/> Back</button>
      <div className="empty-state"><p>Seller not found</p></div>
    </div>
  )

  return (
    <div className="fade-in">
      <button className="btn btn-ghost btn-sm" style={{ marginBottom:20 }} onClick={() => go("home")}>
        <ArrowLeft size={14}/> Back to Shop
      </button>

      {loading && <div className="alert alert-loading">{loading}</div>}
      {error   && <div className="alert alert-error">{error}</div>}

      {seller && (
        <>
          {/* ── Store banner ── */}
          <div className="card" style={{ background:"linear-gradient(135deg,#1a1a2e,#0f3460)", border:"none", color:"#fff", padding:32, marginBottom:20 }}>
            <div style={{ display:"flex", gap:20, alignItems:"center", flexWrap:"wrap" }}>
              <div style={{ width:80, height:80, borderRadius:"50%", overflow:"hidden", border:"4px solid rgba(255,255,255,.2)", flexShrink:0, background:"linear-gradient(135deg,#ff7043,#ffd166)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:32, fontWeight:900, color:"#fff" }}>
                {seller.profile_photo
                  ? <img src={`${BASE_URL}/static/images/${seller.profile_photo}`} alt={seller.username} style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
                  : seller.username?.[0]?.toUpperCase()
                }
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontFamily:"'Righteous',cursive", fontSize:26 }}>{seller.username}'s Store</div>
                {seller.bio && <div style={{ opacity:.75, fontSize:14, marginTop:4, lineHeight:1.7 }}>{seller.bio}</div>}
                <div style={{ display:"flex", gap:14, marginTop:10, flexWrap:"wrap" }}>
                  {seller.location && <div style={{ display:"flex", alignItems:"center", gap:5, fontSize:13, opacity:.7 }}><MapPin size={13}/> {seller.location}</div>}
                  {seller.website  && <a href={seller.website} target="_blank" rel="noreferrer" style={{ display:"flex", alignItems:"center", gap:5, fontSize:13, opacity:.7, color:"#fff" }}><Globe size={13}/> Website</a>}
                  {seller.facebook  && <a href={seller.facebook}  target="_blank" rel="noreferrer" style={{ color:"#fff", opacity:.7 }}><Facebook  size={16}/></a>}
                  {seller.instagram && <a href={seller.instagram} target="_blank" rel="noreferrer" style={{ color:"#fff", opacity:.7 }}><Instagram size={16}/></a>}
                  {seller.twitter   && <a href={seller.twitter}   target="_blank" rel="noreferrer" style={{ color:"#fff", opacity:.7 }}><Twitter   size={16}/></a>}
                </div>
              </div>
              <div style={{ display:"flex", gap:20, textAlign:"center" }}>
                <div><div style={{ fontFamily:"'Righteous',cursive", fontSize:24, color:"#00c896" }}>{products.length}</div><div style={{ fontSize:12, opacity:.6, fontWeight:700 }}>Products</div></div>
                <div><div style={{ fontFamily:"'Righteous',cursive", fontSize:24, color:"#4f8ef7" }}>{services.length}</div><div style={{ fontSize:12, opacity:.6, fontWeight:700 }}>Services</div></div>
              </div>
            </div>
          </div>

          {/* ── Tabs ── */}
          <div style={{ display:"flex", gap:4, background:"#f0f4ff", borderRadius:12, padding:4, marginBottom:20, width:"fit-content" }}>
            {[["products","Products"],["services","Services"]].map(([t,l]) => (
              <button key={t} onClick={() => setTab(t)} style={{ display:"flex", alignItems:"center", gap:6, padding:"8px 18px", borderRadius:9, fontWeight:800, fontSize:13, cursor:"pointer", border:"none", background:tab===t?"#fff":"transparent", color:tab===t?"#1a1a2e":"#6c757d", fontFamily:"'Nunito',sans-serif" }}>
                {t==="products" ? <Package size={14}/> : <Star size={14}/>} {l}
              </button>
            ))}
          </div>

          {/* ── Products ── */}
          {tab === "products" && (
            <>
              {products.length === 0 && <div className="empty-state"><div className="icon"><Package size={48} strokeWidth={1} color="#6c757d"/></div><p>No products listed yet</p></div>}
              <div className="grid-auto">
                {products.map(p => (
                  <div key={p.id} className="product-card">
                    <div className="product-card-img" style={{ cursor:"pointer" }} onClick={() => go("product-detail", { product: p })}>
                      {p.product_photo
                        ? <img src={`${BASE_URL}/static/images/${p.product_photo}`} alt={p.product_name} onError={e => { e.target.style.display="none"; e.target.nextSibling.style.display="flex" }}/>
                        : null}
                      <span style={{ display:p.product_photo?"none":"flex", alignItems:"center", justifyContent:"center", width:"100%", height:"100%" }}>
                        <Package size={48} strokeWidth={1} color="#a0aec0"/>
                      </span>
                    </div>
                    <div className="product-card-body">
                      <div className="product-card-name">{p.product_name}</div>
                      <div className="product-card-desc">{p.product_description}</div>
                      <div className="product-card-price" style={{ marginBottom:10 }}>KES {parseFloat(p.product_cost||0).toLocaleString()}</div>
                      <button className="btn btn-primary btn-full" onClick={() => { cart.add(p); toast("Added to cart") }}>
                        <ShoppingCart size={14}/> Add to Cart
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ── Services ── */}
          {tab === "services" && (
            <>
              {services.length === 0 && <div className="empty-state"><div className="icon"><Star size={48} strokeWidth={1} color="#6c757d"/></div><p>No services listed yet</p></div>}
              <div className="grid-3">
                {services.map(s => (
                  <div key={s.id} className="service-card">
                    <div className="service-card-top" style={{ background:"#4f8ef7" }}/>
                    <div style={{ width:46, height:46, borderRadius:12, background:"#f0f4ff", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:12 }}>
                      <Star size={22} color="#4f8ef7"/>
                    </div>
                    <div style={{ fontWeight:900, fontSize:15, marginBottom:4 }}>{s.title}</div>
                    {s.category && <span className="badge badge-blue" style={{ fontSize:10, marginBottom:8, display:"inline-block" }}>{s.category}</span>}
                    <div style={{ fontSize:12, color:"#6c757d", marginBottom:14, lineHeight:1.6 }}>{s.description}</div>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                      <div style={{ fontSize:20, fontWeight:900, color:"#4f8ef7" }}>KES {parseFloat(s.price||0).toLocaleString()}</div>
                      <button className="btn btn-primary btn-sm" onClick={() => toast(`Request sent for: ${s.title}`)}>Hire</button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
