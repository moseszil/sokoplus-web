import React from "react"
import { BASE_URL } from "../../App"
import { ShoppingCart, Package, Trash2, Plus, Minus, ArrowLeft, Tag } from "lucide-react"

export default function Cart({ go, cart, toast }) {
  if (cart.items.length === 0) return (
    <div className="fade-in">
      <h2 className="page-title">My <span>Cart</span></h2>
      <div className="card empty-state">
        <div className="icon"><ShoppingCart size={52} strokeWidth={1} color="#6c757d"/></div>
        <p>Your cart is empty</p>
        <button className="btn btn-primary" style={{ marginTop:16 }} onClick={() => go("home")}>
          <Package size={15}/> Start Shopping
        </button>
      </div>
    </div>
  )

  return (
    <div className="fade-in">
      <h2 className="page-title">My <span>Cart</span> ({cart.count} items)</h2>
      <div className="grid-2" style={{ alignItems:"flex-start" }}>
        <div>
          {cart.items.map(item => (
            <div key={item.id} className="card" style={{ display:"flex", gap:14, alignItems:"center" }}>
              <div style={{ width:60, height:60, borderRadius:12, background:"linear-gradient(135deg,#e0e7ff,#d4f5ec)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, overflow:"hidden" }}>
                {/* condensed conditional rendering */}
                {item.product_photo
                  ? <img src={`${BASE_URL}/static/images/${item.product_photo}`} alt={item.product_name} style={{ width:"100%", height:"100%", objectFit:"cover" }}
                      onError={e => { e.target.style.display="none"; e.target.nextSibling.style.display="flex" }}/>
                  : null}
                <span style={{ display:item.product_photo?"none":"flex" }}><Package size={26} strokeWidth={1} color="#a0aec0"/></span>
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:800, fontSize:14 }}>{item.product_name}</div>
                <div style={{ fontSize:12, color:"#6c757d", display:"flex", alignItems:"center", gap:4, marginTop:2 }}>
                  <Tag size={11}/> {item.category}
                </div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontWeight:900, color:"#00c896", fontSize:15, marginBottom:8 }}>
                  KES {(parseFloat(item.product_cost||0)*item.qty).toLocaleString()}
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                  {/* reducing the quanity of the item selected */}
                  <button onClick={() => cart.updateQty(item.id, item.qty-1)} style={{ width:26, height:26, borderRadius:8, border:"2px solid #e0e7ff", background:"#fff", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
                    <Minus size={12}/>
                  </button>
                  <span style={{ fontWeight:900, minWidth:20, textAlign:"center" }}>{item.qty}</span>
                  {/* increasing the quanity of the item selected */}
                  <button onClick={() => cart.updateQty(item.id, item.qty+1)} style={{ width:26, height:26, borderRadius:8, border:"2px solid #e0e7ff", background:"#fff", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
                    <Plus size={12}/>
                  </button>
                  <button onClick={() => { cart.remove(item.id); toast("Item removed") }} style={{ width:26, height:26, borderRadius:8, border:"2px solid #ffe6e6", background:"#fff0f0", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", marginLeft:2 }}>
                    <Trash2 size={12} color="#ef4444"/>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="card" style={{ background:"linear-gradient(135deg,#f8faff,#f0f4ff)", border:"none", position:"sticky", top:20 }}>
          <div style={{ fontWeight:900, fontSize:16, marginBottom:14 }}>Order Summary</div>
          {cart.items.map(i => (
            <div key={i.id} style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", fontSize:13, borderBottom:"1px solid #e0e7ff" }}>
              <span style={{ color:"#6c757d", fontWeight:700 }}>{i.product_name} x {i.qty}</span>
              <span style={{ fontWeight:800 }}>KES {(parseFloat(i.product_cost||0)*i.qty).toLocaleString()}</span>
            </div>
          ))}
          <div style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", fontSize:13 }}>
            <span style={{ color:"#6c757d", fontWeight:700 }}>Delivery</span>
            <span style={{ color:"#00c896", fontWeight:800 }}>FREE</span>
          </div>
          <div className="divider"/>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:18 }}>
            <span style={{ fontWeight:900, fontSize:15 }}>Total</span>
            <span style={{ fontWeight:900, fontSize:22, color:"#00c896" }}>KES {cart.total.toLocaleString()}</span>
          </div>
          <button className="btn btn-primary btn-full" style={{ padding:12, fontSize:14 }} onClick={() => go("checkout")}>
            Proceed to Checkout
          </button>
          <button className="btn btn-ghost btn-full" style={{ marginTop:10 }} onClick={() => go("home")}>
            <ArrowLeft size={14}/> Continue Shopping
          </button>
        </div>
      </div>
    </div>
  )
}
