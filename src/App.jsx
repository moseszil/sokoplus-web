import React, { useState } from "react"
import "./App.css"

// Auth
import Login  from "./pages/auth/Login"
import Signup from "./pages/auth/Signup"

// Buyer
import Home           from "./pages/buyer/Home"
import Cart           from "./pages/buyer/Cart"
import Checkout       from "./pages/buyer/Checkout"
import TrackOrder     from "./pages/buyer/TrackOrder"
import Reviews        from "./pages/buyer/Reviews"

// Seller
import SellerDashboard from "./pages/seller/SellerDashboard"
import AddProduct      from "./pages/seller/AddProduct"
import AddService      from "./pages/seller/AddService"
import MyOrders        from "./pages/seller/MyOrders"
import Earnings        from "./pages/seller/Earnings"

// Admin
import AdminDashboard  from "./pages/admin/AdminDashboard"
import ManageUsers     from "./pages/admin/ManageUsers"
import ManageProducts  from "./pages/admin/ManageProducts"
import ManageServices  from "./pages/admin/ManageServices"
import OrdersBoard     from "./pages/admin/OrdersBoard"
import Analytics       from "./pages/admin/Analytics"

// Shared
import Chat              from "./pages/Chat"
import Profile           from "./pages/Profile"
import Landing           from "./pages/Landing"
import ProductDetail     from "./pages/buyer/ProductDetail"
import OrderHistory      from "./pages/buyer/OrderHistory"
import SellerStorefront  from "./pages/SellerStorefront"
import SellerVerification from "./pages/admin/SellerVerification"
import Reports           from "./pages/admin/Reports"
import ReportContent     from "./pages/ReportContent"
import ExpertDirectory  from "./pages/expert/ExpertDirectory"
import ExpertProfile    from "./pages/expert/ExpertProfile"
import QAForum          from "./pages/expert/QAForum"
import QuestionDetail   from "./pages/expert/QuestionDetail"
import ExpertTips       from "./pages/expert/ExpertTips"
import FarmJournal      from "./pages/farmer/FarmJournal"
import CropCalendar     from "./pages/farmer/CropCalendar"
import MarketPrices     from "./pages/farmer/MarketPrices"
import ProfitCalculator from "./pages/farmer/ProfitCalculator"
import FarmerGroups     from "./pages/community/FarmerGroups"
import Transport        from "./pages/farmer/Transport"
import Notifications from "./pages/Notifications"
import Sidebar       from "./components/Sidebar"

export const BASE_URL = "http://127.0.0.1:5000"
export const API      = `${BASE_URL}/api`

// simple cart hook
function useCart() {
  const [items, setItems] = useState([])
  const add = (p) => setItems(prev => {
    const ex = prev.find(i => i.id === p.id)
    return ex ? prev.map(i => i.id === p.id ? {...i, qty: i.qty+1} : i) : [...prev, {...p, qty:1}]
  })
  const remove    = (id)      => setItems(prev => prev.filter(i => i.id !== id))
  const updateQty = (id, qty) => { if (qty < 1) { remove(id); return; } setItems(prev => prev.map(i => i.id===id ? {...i,qty} : i)) }
  const clear     = ()        => setItems([])
  const total     = items.reduce((s,i) => s + parseFloat(i.product_cost||0)*i.qty, 0)
  const count     = items.reduce((s,i) => s + i.qty, 0)
  return { items, add, remove, updateQty, clear, total, count }
}

// simple toast hook
function useToast() {
  const [msg, setMsg] = useState("")
  const show = (m) => { setMsg(m); setTimeout(() => setMsg(""), 3000) }
  return { msg, show }
}

export default function App() {
  const [user,       setUser]       = useState(null)
  const [dark,       setDark]       = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [page,       setPage]       = useState("landing")
  const [pageData,   setPageData]   = useState({})
  const [notifCount, setNotifCount] = useState(3)
  const cart  = useCart()
  const toast = useToast()

  const go = (p, data = {}) => { setPage(p); setPageData(data); window.scrollTo(0,0) }

  const onLogin = (u) => {
    setUser(u)
    if      (u.role === "admin")        go("admin-dashboard")
    else if (u.role === "seller")       go("seller-dashboard")
    else if (u.role === "farmer")       go("seller-dashboard")
    else if (u.role === "expert")       go("seller-dashboard")
    else if (u.role === "transporter")  go("seller-dashboard")
    else if (u.role === "input_dealer") go("seller-dashboard")
    else                                go("home")
  }

  const onLogout = () => { setUser(null); go("login"); cart.clear() }

  const toggleDark = () => {
    setDark(d => {
      document.body.classList.toggle("dark", !d)
      return !d
    })
  }

  const props = { user, go, cart, pageData, notifCount, setNotifCount, toast: toast.show }

  // Public pages — no sidebar
  if (page === "landing") return <><Landing {...props}/>{toast.msg && <div className="toast">{toast.msg}</div>}</>
  if (page === "login")   return <><Login  {...props} onLogin={onLogin}/>{toast.msg && <div className="toast">{toast.msg}</div>}</>
  if (page === "signup")  return <><Signup {...props} onLogin={onLogin}/>{toast.msg && <div className="toast">{toast.msg}</div>}</>

  const PAGES = {
    "home":             <Home             {...props}/>,
    "cart":             <Cart             {...props}/>,
    "checkout":         <Checkout         {...props}/>,
    "track-order":      <TrackOrder       {...props}/>,
    "reviews":          <Reviews          {...props}/>,
    "seller-dashboard": <SellerDashboard  {...props}/>,
    "add-product":      <AddProduct       {...props}/>,
    "add-service":      <AddService       {...props}/>,
    "my-orders":        <MyOrders         {...props}/>,
    "earnings":         <Earnings         {...props}/>,
    "admin-dashboard":  <AdminDashboard   {...props}/>,
    "manage-users":     <ManageUsers      {...props}/>,
    "manage-products":  <ManageProducts   {...props}/>,
    "manage-services":  <ManageServices   {...props}/>,
    "orders-board":     <OrdersBoard      {...props}/>,
    "analytics":        <Analytics        {...props}/>,
    "chat":             <Chat             {...props}/>,
    "profile":          <Profile          {...props}/>,
    "product-detail":   <ProductDetail     {...props}/>,
    "order-history":    <OrderHistory      {...props}/>,
    "seller-profile":   <SellerStorefront  {...props}/>,
    "seller-verify":    <SellerVerification {...props}/>,
    "reports":          <Reports           {...props}/>,
    "report-content":   <ReportContent     {...props}/>,
    "experts":          <ExpertDirectory   {...props}/>,
    "expert-profile":   <ExpertProfile     {...props}/>,
    "qa-forum":         <QAForum           {...props}/>,
    "question-detail":  <QuestionDetail    {...props}/>,
    "expert-tips":      <ExpertTips        {...props}/>,
    "farm-journal":     <FarmJournal       {...props}/>,
    "crop-calendar":    <CropCalendar      {...props}/>,
    "market-prices":    <MarketPrices      {...props}/>,
    "profit-calculator":<ProfitCalculator  {...props}/>,
    "farmer-groups":    <FarmerGroups      {...props}/>,
    "transport":        <Transport         {...props}/>,
    "notifications":    <Notifications    {...props} setNotifCount={setNotifCount}/>,
  }

  return (
    <div className="app-layout">
      <Sidebar user={user} page={page} go={go} cart={cart} notifCount={notifCount} onLogout={onLogout} dark={dark} toggleDark={toggleDark} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}/>
      <div className="main-content">
        {PAGES[page] || <Home {...props}/>}
      </div>
      {toast.msg && <div className="toast">{toast.msg}</div>}
    </div>
  )
}
