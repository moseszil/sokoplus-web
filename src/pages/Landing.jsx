import React from "react"
import { ShoppingCart, Star, Package, Truck, CreditCard, MessageCircle, ChevronRight, Leaf } from "lucide-react"
import about from "../components/about"
import ImageUploader from "../components/about"

export default function Landing({ go }) {

  const HOW = [
    { Icon:Package,     step:"01", title:"Browse & Discover",  desc:"Browse fresh produce, groceries and freelance services all in one place."  },
    { Icon:ShoppingCart,step:"02", title:"Add to Cart & Order", desc:"Pick what you need, add to cart and checkout in seconds."                   },
    { Icon:CreditCard,  step:"03", title:"Pay via M-Pesa",      desc:"Fast, secure payment via M-Pesa STK push straight to your phone."          },
    { Icon:Truck,       step:"04", title:"Track & Receive",     desc:"Track your order live on a map and receive it at your doorstep."            },
  ]

  const FEATURES = [
    { Icon:Package,      title:"Fresh Products",     desc:"Farm-fresh produce delivered fast.",          color:"#00c896" },
    { Icon:Star,         title:"Trusted Sellers",    desc:"Verified sellers with real reviews.",         color:"#ffd166" },
    { Icon:CreditCard,   title:"M-Pesa Payments",    desc:"Pay securely with M-Pesa STK push.",          color:"#4f8ef7" },
    { Icon:Truck,        title:"Live Tracking",      desc:"Track your rider on a live map.",             color:"#f72585" },
    { Icon:MessageCircle,title:"Direct Chat",        desc:"Message sellers directly in-app.",            color:"#845ef7" },
    { Icon:ShoppingCart, title:"Easy Checkout",      desc:"3-step checkout, done in under a minute.",    color:"#ff7043" },
  ]

  const TESTIMONIALS = [
    { name:"Jane W.",  role:"Buyer",  text:"SokoPlus saved me so much time. Fresh veggies at my door in under an hour!",        rating:5 },
    { name:"John M.",  role:"Seller", text:"I've grown my farm business 3x since listing on SokoPlus. Highly recommend.",        rating:5 },
    { name:"Mary A.",  role:"Buyer",  text:"The M-Pesa checkout is seamless. No cash, no hassle. Love it.",                        rating:5 },
  ]


  return (
    <div style={{ fontFamily:"'Nunito',sans-serif", color:"#1a1a2e", overflowX:"hidden" }}>

      {/* ── Navbar ── */}
      <nav style={{ position:"fixed", top:0, left:0, right:0, zIndex:100, background:"rgba(255,255,255,.95)", backdropFilter:"blur(10px)", borderBottom:"1px solid #e0e7ff", padding:"14px 48px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ fontFamily:"'Righteous',cursive", fontSize:24, color:"#1a1a2e", display:"flex", alignItems:"center", gap:8 }}>
          <Leaf size={22} color="#00c896"/> Soko<span style={{ color:"#00c896" }}>Plus</span>
        </div>
        <div style={{ display:"flex", gap:10 }}>
          <button onClick={() => go("login")} style={{ padding:"9px 22px", borderRadius:10, border:"2px solid #e0e7ff", background:"transparent", fontWeight:800, fontSize:13, cursor:"pointer", fontFamily:"'Nunito',sans-serif", color:"#1a1a2e" }}>
            Sign In
          </button>
          <button onClick={() => go("signup")} style={{ padding:"9px 22px", borderRadius:10, border:"none", background:"linear-gradient(90deg,#00c896,#4f8ef7)", color:"#fff", fontWeight:800, fontSize:13, cursor:"pointer", fontFamily:"'Nunito',sans-serif", display:"flex", alignItems:"center", gap:6 }}>
            Get Started <ChevronRight size={14}/>
          </button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section style={{ minHeight:"100vh", background:"linear-gradient(135deg,#1a1a2e 0%,#0f3460 60%,#1a1a2e 100%)", display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", textAlign:"center", padding:"120px 48px 80px", position:"relative", overflow:"hidden" }}>
        {/* background blobs */}
        <div style={{ position:"absolute", width:500, height:500, borderRadius:"50%", background:"rgba(0,200,150,.08)", top:-100, right:-100 }}/>
        <div style={{ position:"absolute", width:400, height:400, borderRadius:"50%", background:"rgba(79,142,247,.08)", bottom:-80, left:-80 }}/>

        <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(0,200,150,.15)", border:"1px solid rgba(0,200,150,.3)", borderRadius:30, padding:"6px 18px", fontSize:13, fontWeight:800, color:"#00c896", marginBottom:24 }}>
          <Leaf size={14}/> Connecting Farmers to Buyers & Experts
        </div>

        <h1 style={{ fontFamily:"'Righteous',cursive", fontSize:"clamp(36px,6vw,72px)", color:"#fff", lineHeight:1.1, marginBottom:20, maxWidth:800 }}>
          Fresh from the Farm,<br/><span style={{ color:"#00c896" }}>Right to Your Door</span>
        </h1>

        <p style={{ fontSize:18, color:"rgba(255,255,255,.7)", maxWidth:560, lineHeight:1.8, marginBottom:36 }}>
          Shop fresh produce, hire talented freelancers and pay securely via M-Pesa — all in one colorful marketplace.
        </p>

        <div style={{ display:"flex", gap:14, flexWrap:"wrap", justifyContent:"center" }}>
          <button onClick={() => go("signup")} style={{ padding:"14px 32px", borderRadius:12, border:"none", background:"linear-gradient(90deg,#00c896,#4f8ef7)", color:"#fff", fontWeight:900, fontSize:16, cursor:"pointer", fontFamily:"'Nunito',sans-serif", display:"flex", alignItems:"center", gap:8 }}>
            <ShoppingCart size={18}/> Start Shopping
          </button>
          <button onClick={() => go("signup")} style={{ padding:"14px 32px", borderRadius:12, border:"2px solid rgba(255,255,255,.2)", background:"transparent", color:"#fff", fontWeight:900, fontSize:16, cursor:"pointer", fontFamily:"'Nunito',sans-serif", display:"flex", alignItems:"center", gap:8 }}>
            <Star size={18}/> Become a Seller
          </button>
        </div>

        {/* Stats */}
        <div style={{ display:"flex", gap:48, marginTop:64, flexWrap:"wrap", justifyContent:"center" }}>
          {[["1,284+","Active Users"],["342+","Products Listed"],["2,100+","Orders Delivered"],["98%","Happy Buyers"]].map(([v,l],i) => (
            <div key={i} style={{ textAlign:"center" }}>
              <div style={{ fontFamily:"'Righteous',cursive", fontSize:32, color:"#00c896" }}>{v}</div>
              <div style={{ fontSize:13, color:"rgba(255,255,255,.5)", fontWeight:700, marginTop:4 }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section style={{ padding:"80px 48px", background:"#f0f4ff" }}>
        <div style={{ textAlign:"center", marginBottom:52 }}>
          <div style={{ fontFamily:"'Righteous',cursive", fontSize:36, color:"#1a1a2e", marginBottom:12 }}>
            How It <span style={{ color:"#00c896" }}>Works</span>
          </div>
          <p style={{ color:"#6c757d", fontSize:16, maxWidth:480, margin:"0 auto" }}>
            From farm to door in four simple steps.
          </p>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))", gap:24, maxWidth:1100, margin:"0 auto" }}>
          {HOW.map((h,i) => (
            <div key={i} style={{ background:"#fff", borderRadius:20, padding:28, border:"1px solid #e0e7ff", boxShadow:"0 4px 24px rgba(79,142,247,.08)", position:"relative" }}>
              <div style={{ fontFamily:"'Righteous',cursive", fontSize:48, color:"#f0f4ff", position:"absolute", top:16, right:20, lineHeight:1 }}>{h.step}</div>
              <div style={{ width:52, height:52, borderRadius:14, background:"linear-gradient(135deg,#00c896,#4f8ef7)", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:16 }}>
                <h.Icon size={24} color="#fff"/>
              </div>
              <div style={{ fontWeight:900, fontSize:16, marginBottom:8 }}>{h.title}</div>
              <div style={{ fontSize:13, color:"#6c757d", lineHeight:1.7 }}>{h.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ padding:"80px 48px", background:"#fff" }}>
        <div style={{ textAlign:"center", marginBottom:52 }}>
          <div style={{ fontFamily:"'Righteous',cursive", fontSize:36, color:"#1a1a2e", marginBottom:12 }}>
            Why Choose <span style={{ color:"#00c896" }}>SokoPlus</span>
          </div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))", gap:20, maxWidth:1100, margin:"0 auto" }}>
          {FEATURES.map((f,i) => (
            <div key={i} style={{ padding:"24px 26px", borderRadius:18, border:"1px solid #e0e7ff", display:"flex", gap:16, alignItems:"flex-start", transition:".2s" }}>
              <div style={{ width:46, height:46, borderRadius:12, background:`${f.color}18`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <f.Icon size={22} color={f.color}/>
              </div>
              <div>
                <div style={{ fontWeight:900, fontSize:15, marginBottom:5 }}>{f.title}</div>
                <div style={{ fontSize:13, color:"#6c757d", lineHeight:1.6 }}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section style={{ padding:"80px 48px", background:"#f0f4ff" }}>
        <div style={{ textAlign:"center", marginBottom:52 }}>
          <div style={{ fontFamily:"'Righteous',cursive", fontSize:36, color:"#1a1a2e", marginBottom:12 }}>
            What People <span style={{ color:"#00c896" }}>Say</span>
          </div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))", gap:20, maxWidth:1000, margin:"0 auto" }}>
          {TESTIMONIALS.map((t,i) => (
            <div key={i} style={{ background:"#fff", borderRadius:20, padding:28, border:"1px solid #e0e7ff", boxShadow:"0 4px 20px rgba(79,142,247,.08)" }}>
              <div style={{ display:"flex", gap:3, marginBottom:14 }}>
                {[1,2,3,4,5].map(n => <Star key={n} size={16} fill="#ffd166" color="#ffd166"/>)}
              </div>
              <p style={{ fontSize:14, color:"#1a1a2e", lineHeight:1.8, marginBottom:18, fontStyle:"italic" }}>"{t.text}"</p>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <div style={{ width:38, height:38, borderRadius:"50%", background:"linear-gradient(135deg,#00c896,#4f8ef7)", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:900, color:"#fff", fontSize:15 }}>{t.name[0]}</div>
                <div>
                  <div style={{ fontWeight:800, fontSize:14 }}>{t.name}</div>
                  <div style={{ fontSize:11, color:"#6c757d" }}>{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      

      {/* ── CTA ── */}
      <section style={{ padding:"80px 48px", background:"linear-gradient(135deg,#1a1a2e,#0f3460)", textAlign:"center" }}>
        <div style={{ fontFamily:"'Righteous',cursive", fontSize:40, color:"#fff", marginBottom:16 }}>
          Ready to Join <span style={{ color:"#00c896" }}>SokoPlus</span>?
        </div>
        <p style={{ color:"rgba(255,255,255,.6)", fontSize:16, marginBottom:32, maxWidth:480, margin:"0 auto 32px" }}>
          Sign up free today and start buying or selling in minutes.
        </p>
        <div style={{ display:"flex", gap:14, justifyContent:"center", flexWrap:"wrap" }}>
          <button onClick={() => go("signup")} style={{ padding:"14px 36px", borderRadius:12, border:"none", background:"linear-gradient(90deg,#00c896,#4f8ef7)", color:"#fff", fontWeight:900, fontSize:16, cursor:"pointer", fontFamily:"'Nunito',sans-serif" }}>
            Create Free Account
          </button>
          <button onClick={() => go("login")} style={{ padding:"14px 36px", borderRadius:12, border:"2px solid rgba(255,255,255,.2)", background:"transparent", color:"#fff", fontWeight:900, fontSize:16, cursor:"pointer", fontFamily:"'Nunito',sans-serif" }}>
            Sign In
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ background:"#0d0d1a", padding:"28px 48px", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
        <div style={{ fontFamily:"'Righteous',cursive", fontSize:18, color:"#fff", display:"flex", alignItems:"center", gap:8 }}>
          <Leaf size={16} color="#00c896"/> Soko<span style={{ color:"#00c896" }}>Plus</span>
        </div>
        <div style={{ fontSize:12, color:"rgba(255,255,255,.3)", fontWeight:700 }}>
          © 2026 SokoPlus. Kenya's Farm-to-Door Platform.
        </div>
      </footer>

    </div>
  )
}
