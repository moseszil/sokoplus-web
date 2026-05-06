import React from "react"
import {
  Home, ShoppingCart, Package, Star, BarChart2,
  MessageCircle, Bell, MapPin, Users, PlusCircle,
  DollarSign, Settings, LogOut, Layers, 
  UserCircle, Moon, Sun, History, ShieldCheck, Calendar, BookOpen, TrendingUp, Calculator, Truck, Lightbulb, HelpCircle, Award,
  FileBarChart, X, Menu, Leaf
} from "lucide-react"

const ROLE_GRAD = {
  admin:  "linear-gradient(135deg,#845ef7,#f72585)",
  seller: "linear-gradient(135deg,#ff7043,#ffd166)",
  user:   "linear-gradient(135deg,#00c896,#4f8ef7)",
}
const NAV = [
  // ── Main ──────────────────────────────────────────────────────────────────
  { id:"home",             label:"Home / Shop",      icon: Home,          roles:["buyer","user","farmer","expert","transporter","input_dealer"] },
  { id:"seller-dashboard", label:"Dashboard",         icon: BarChart2,     roles:["seller","farmer","expert","transporter","input_dealer"] },
  { id:"admin-dashboard",  label:"Dashboard",         icon: BarChart2,     roles:["admin"]                   },
  { id:"cart",             label:"My Cart",           icon: ShoppingCart,  roles:["buyer","user","farmer"], cart: true },
  { id:"order-history",    label:"My Orders",         icon: History,       roles:["buyer","user","farmer"]   },
  { id:"my-orders",        label:"My Orders",         icon: Package,       roles:["seller","expert","transporter","input_dealer"] },
  { id:"earnings",         label:"Earnings",          icon: DollarSign,    roles:["seller","farmer","expert","transporter","input_dealer"] },
  { sec: "Manage" },
  { id:"add-product",      label:"List Produce",      icon: PlusCircle,    roles:["seller","farmer","input_dealer"] },
  { id:"add-service",      label:"Offer Service",     icon: Star,          roles:["seller","farmer","expert","transporter","input_dealer"] },
  { id:"manage-products",  label:"Products",          icon: Package,       roles:["admin"]                   },
  { id:"manage-services",  label:"Services",          icon: Layers,        roles:["admin"]                   },
  { id:"manage-users",     label:"Users",             icon: Users,         roles:["admin"]                   },
  { id:"orders-board",     label:"Orders Board",      icon: Settings,      roles:["admin"]                   },
  { id:"seller-verify",    label:"Verify Sellers",    icon: ShieldCheck,   roles:["admin"]                   },
  { id:"analytics",        label:"Analytics",         icon: TrendingUp,    roles:["admin"]                   },
  { id:"reports",          label:"Reports",           icon: FileBarChart,  roles:["admin","seller","farmer"]  },
  { sec: "Farm Tools" },
  { id:"crop-calendar",     label:"Crop Calendar",    icon: Calendar,      roles:["farmer","seller","admin"]  },
  { id:"farm-journal",      label:"Farm Journal",     icon: BookOpen,      roles:["farmer","seller","admin"]  },
  { id:"market-prices",     label:"Market Prices",    icon: TrendingUp,    roles:["farmer","seller","buyer","user","admin","expert"] },
  { id:"profit-calculator", label:"Profit Calculator",icon: Calculator,    roles:["farmer","seller","admin"]  },
  { id:"transport",         label:"Transport",         icon: Truck,         roles:["farmer","seller","admin","transporter"] },
  { sec: "Community" },
  { id:"farmer-groups",     label:"Farmer Groups",    icon: Users,         roles:["farmer","buyer","user","seller","admin","expert"] },
  { id:"expert-tips",       label:"Expert Tips",      icon: Lightbulb,     roles:["farmer","buyer","user","seller","admin","expert","transporter","input_dealer"] },
  { id:"qa-forum",          label:"Ask an Expert",    icon: HelpCircle,    roles:["farmer","buyer","user","seller","admin","expert","transporter","input_dealer"] },
  { id:"experts",           label:"Find Experts",     icon: Award,         roles:["farmer","buyer","user","seller","admin","transporter","input_dealer"] },
  { sec: "More" },
  { id:"track-order",      label:"Track Order",       icon: MapPin,        roles:["buyer","user","farmer","seller","admin"] },
  { id:"chat",             label:"Live Chat",         icon: MessageCircle, roles:["buyer","user","seller","farmer","admin","expert","transporter","input_dealer"] },
  { id:"notifications",    label:"Notifications",     icon: Bell,          roles:["buyer","user","seller","farmer","admin","expert","transporter","input_dealer"], notif: true },
  { id:"profile",          label:"My Profile",        icon: UserCircle,    roles:["buyer","user","seller","farmer","admin","expert","transporter","input_dealer"] },
]

export default function Sidebar({ user, page, go, cart, notifCount, onLogout, dark, toggleDark, sidebarOpen, setSidebarOpen }) {
  const role = user?.role || "user"

  const NavContent = () => (
    <>
      <div className="sidebar-logo">
        <Leaf size={18} color="#00c896"/> Soko<span>Plus</span>
        <span className="sidebar-badge">{role}</span>
        
      </div>

      <div className="sidebar-nav">
        {NAV.map((n, i) => {
          if (n.sec) return <div key={i} className="sidebar-section">{n.sec}</div>
          if (!n.roles.includes(role)) return null
          const Icon = n.icon
          return (
            <button key={n.id} className={`nav-item ${page === n.id ? "active" : ""}`}
              onClick={() => { go(n.id); setSidebarOpen(false) }}>
              <Icon size={16} className="icon"/>
              {n.label}
              {n.cart && cart.count > 0 && <span className="nav-badge">{cart.count}</span>}
              {n.notif && notifCount > 0 && <span className="nav-badge">{notifCount}</span>}
            </button>
          )
        })}
      </div>

      <div className="sidebar-footer">
        {/* Dark mode toggle */}
        <button onClick={toggleDark} style={{ width:"100%", display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:10, border:"1.5px solid rgba(255,255,255,.1)", background:"transparent", color:"rgba(255,255,255,.55)", fontWeight:800, fontSize:12, cursor:"pointer", fontFamily:"'Nunito',sans-serif", marginBottom:8 }}>
          {dark ? <Sun size={14}/> : <Moon size={14}/>}
          {dark ? "Light Mode" : "Dark Mode"}
        </button>

        <div className="user-card">
          <div className="user-avatar" style={{ background: ROLE_GRAD[role] }}>
            {user?.username?.[0]?.toUpperCase()}
          </div>
          <div>
            <div className="user-name">{user?.username}</div>
            <div className="user-email">{user?.email}</div>
          </div>
        </div>
        <button className="signout-btn" onClick={onLogout}>
          <LogOut size={14} style={{ marginRight:6 }}/> Sign Out
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile top nav */}
      <div className="mobile-nav">
        <div className="mobile-nav-logo"><Leaf size={16} color="#00c896"/> Soko<span>Plus</span></div>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          {notifCount > 0 && (
            <button onClick={() => { go("notifications"); setSidebarOpen(false) }} style={{ background:"none", border:"none", color:"#fff", cursor:"pointer", position:"relative" }}>
              <Bell size={20}/>
              <span style={{ position:"absolute", top:-4, right:-4, background:"#f72585", color:"#fff", fontSize:9, fontWeight:900, width:16, height:16, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center" }}>{notifCount}</span>
            </button>
          )}
          <button className="hamburger" onClick={() => setSidebarOpen(o => !o)}>
            {sidebarOpen ? <X size={22}/> : <Menu size={22}/>}
          </button>
        </div>
      </div>

      {/* Overlay */}
      <div className={`sidebar-overlay ${sidebarOpen?"show":""}`} onClick={() => setSidebarOpen(false)}/>

      {/* Desktop sidebar */}
      <div className="sidebar" style={{ display:"flex" }}>
        <NavContent/>
      </div>

      {/* Mobile sidebar */}
      <div style={{ position:"fixed", top:0, left:0, width:260, height:"100vh", background:"#1a1a2e", zIndex:200, transform:sidebarOpen?"translateX(0)":"translateX(-100%)", transition:"transform .3s", display:"flex", flexDirection:"column", overflowY:"auto" }}>
        <NavContent/>
      </div>
    </>
  )
}