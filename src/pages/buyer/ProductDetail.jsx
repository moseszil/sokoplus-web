import React, { useState, useEffect } from "react"
import axios from "axios"
import { API, BASE_URL } from "../../App"
import { ArrowLeft, ShoppingCart, Package, Tag, Star, User, MapPin, Globe } from "lucide-react"

export default function ProductDetail({ pageData, go, cart, toast }) {
  const product = pageData?.product
  const [seller,  setSeller]  = useState(null)
  const [reviews, setReviews] = useState([])
  const [qty,     setQty]     = useState(1)
  const [loading, setLoading] = useState("")

  useEffect(() => {
    if (!product) { go("home"); return }
    loadSeller()
  }, [product])

  const loadSeller = async () => {
    if (!product?.seller_id) return
    setLoading("Loading...")
    try {
      const r = await axios.get(`${API}/get_profile?user_id=${product.seller_id}`)
      setSeller(r.data)
      setLoading("")
    } catch { setLoading("") }
  }

  if (!product) return null

  const addToCart = () => {
    for (let i = 0; i < qty; i++) cart.add(product)
    toast(`${qty} x ${product.product_name} added to cart`)
  }

  const avg = reviews.length
    ? (reviews.reduce((a,r) => a + parseInt(r.rating||0), 0) / reviews.length).toFixed(1)
    : null

  return (
    <div className="fade-in">
      <button className="btn btn-ghost btn-sm" style={{ marginBottom:20 }} onClick={() => go("home")}>
        <ArrowLeft size={14}/> Back to Shop
      </button>

      <div className="grid-2" style={{ alignItems:"flex-start", gap:24 }}>

        {/* ── Product image ── */}
        <div>
          <div style={{ borderRadius:20, overflow:"hidden", border:"1px solid #e0e7ff", background:"linear-gradient(135deg,#e0e7ff,#d4f5ec)", height:380, display:"flex", alignItems:"center", justifyContent:"center" }}>
            {product.product_photo
              ? <img src={`${BASE_URL}/static/images/${product.product_photo}`} alt={product.product_name}
                  style={{ width:"100%", height:"100%", objectFit:"cover" }}
                  onError={e => { e.target.style.display="none"; e.target.nextSibling.style.display="flex" }}/>
              : null}
            <div style={{ display:product.product_photo?"none":"flex", alignItems:"center", justifyContent:"center", width:"100%", height:"100%" }}>
              <Package size={80} strokeWidth={1} color="#a0aec0"/>
            </div>
          </div>

          {/* Seller card */}
          {seller && (
            <div className="card" style={{ marginTop:16 }}>
              <div style={{ fontWeight:900, fontSize:14, marginBottom:14, color:"#6c757d", display:"flex", alignItems:"center", gap:6 }}>
                <User size={14}/> About the Seller
              </div>
              <div style={{ display:"flex", gap:14, alignItems:"center" }}>
                <div style={{ width:52, height:52, borderRadius:"50%", background:"linear-gradient(135deg,#ff7043,#ffd166)", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:900, color:"#fff", fontSize:20, flexShrink:0, overflow:"hidden" }}>
                  {seller.profile_photo
                    ? <img src={`${BASE_URL}/static/images/${seller.profile_photo}`} alt={seller.username} style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
                    : seller.username?.[0]?.toUpperCase()
                  }
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:900, fontSize:15 }}>{seller.username}</div>
                  {seller.location && <div style={{ fontSize:12, color:"#6c757d", display:"flex", alignItems:"center", gap:4, marginTop:2 }}><MapPin size={11}/>{seller.location}</div>}
                  {seller.bio && <div style={{ fontSize:12, color:"#6c757d", marginTop:4, lineHeight:1.6 }}>{seller.bio}</div>}
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => go("seller-profile", { seller_id: seller.id })}>
                  View Store
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Product info ── */}
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
            {product.category && (
              <span className="badge badge-green" style={{ display:"flex", alignItems:"center", gap:4 }}>
                <Tag size={10}/> {product.category}
              </span>
            )}
          </div>

          <h1 style={{ fontFamily:"'Righteous',cursive", fontSize:30, color:"#1a1a2e", marginBottom:8, lineHeight:1.2 }}>
            {product.product_name}
          </h1>

          <div style={{ fontSize:34, fontWeight:900, color:"#00c896", marginBottom:16 }}>
            KES {parseFloat(product.product_cost||0).toLocaleString()}
          </div>

          <div style={{ fontSize:14, color:"#6c757d", lineHeight:1.9, marginBottom:24, padding:"16px", background:"#f8faff", borderRadius:12, border:"1px solid #e0e7ff" }}>
            {product.product_description || "No description provided."}
          </div>

          {/* Quantity selector */}
          <div style={{ marginBottom:20 }}>
            <div style={{ fontWeight:800, fontSize:13, marginBottom:10 }}>Quantity</div>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <button onClick={() => setQty(q => Math.max(1, q-1))} style={{ width:38, height:38, borderRadius:10, border:"2px solid #e0e7ff", background:"#fff", fontWeight:900, fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>−</button>
              <span style={{ fontWeight:900, fontSize:18, minWidth:32, textAlign:"center" }}>{qty}</span>
              <button onClick={() => setQty(q => q+1)} style={{ width:38, height:38, borderRadius:10, border:"2px solid #e0e7ff", background:"#fff", fontWeight:900, fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>+</button>
              <span style={{ fontSize:13, color:"#6c757d", fontWeight:700 }}>
                = KES {(parseFloat(product.product_cost||0) * qty).toLocaleString()}
              </span>
            </div>
          </div>

          <div style={{ display:"flex", gap:12 }}>
            <button className="btn btn-primary" style={{ flex:1, justifyContent:"center", padding:13, fontSize:15 }} onClick={addToCart}>
              <ShoppingCart size={16}/> Add to Cart
            </button>
            <button className="btn btn-dark" style={{ flex:1, justifyContent:"center", padding:13, fontSize:15 }}
              onClick={() => { addToCart(); go("cart") }}>
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
