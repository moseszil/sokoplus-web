const HighlightsCarousel = () => {
  const highlights = [
  { 
    title: "Weekly Best Seller", 
    user: "Grade A Whole Milk", 
    amount: "KSh 45,200", 
    color: "#00c896", // Matches your primary green
    description: "↑ 12% increase from last week"
  },
  { 
    title: "Low Stock Alert", 
    user: "NPK Fertilizer", 
    amount: "12 Bags Left", 
    color: "#f72585", // Matches your badge pink for urgency
    description: "Reorder suggested by Wednesday"
  },
  {  
    title: "Monthly Revenue Goal", 
    user: "Current Progress", 
    amount: "78%", 
    color: "#4f8ef7", // Matches your accent blue
    description: "KSh 1.2M of 1.5M target reached"
  }
];



  return (
    <div className="carousel-container">
      <div className="carousel-track">
        {highlights.map((item, index) => (
          <div key={index} className="carousel-card" style={{ '--accent': item.color }}>
            <span className="card-badge">Highlight</span>
            <h3>{item.title}</h3>
            <p>{item.user}</p>
            <div className="card-stat">{item.amount}</div>
            <p className="card-description">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
export default HighlightsCarousel;


// const [index, setIndex] = React.useState(0)

// const items = [
//   { title: "Fresh Vegetables", text: "Direct from farms to your home." },
//   { title: "Fast Delivery", text: "Get your order in under 1 hour." },
//   { title: "Secure Payments", text: "Pay easily with M-Pesa." }
// ]

// const next = () => setIndex((index + 1) % items.length)
// const prev = () => setIndex((index - 1 + items.length) % items.length)

// React.useEffect(() => {
//   const interval = setInterval(() => {
//     setIndex(i => (i + 1) % items.length)
//   }, 3000)

//   return () => clearInterval(interval)
// }, [])
