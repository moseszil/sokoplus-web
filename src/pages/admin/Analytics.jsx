import React, { useState, useEffect } from "react";
import axios from "axios";
import { API } from "../../App";
import {
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  Star,
} from "lucide-react";
import CarouselUpdater from "./carouselUpdater";

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading("Loading analytics...");
    try {
      const r = await axios.get(`${API}/dashboard`);
      setStats(r.data);
      setLoading("");
    } catch (err) {
      setLoading("");
      setError(err.message);
    }
  };

  const STATUS_COLORS = ["#00c896", "#4f8ef7", "#ff7043", "#f72585", "#845ef7"];

  return (
    <div className="fade-in">
      <h2 className="page-title">
        Analytics <span>&amp; Reports</span>
      </h2>
      {error && <div className="alert alert-error">{error}</div>}
      {loading && <div className="alert alert-loading">{loading}</div>}

      {stats && (
        <>
          {/* KPI cards */}
          <div
            className="stats-row"
            style={{ gridTemplateColumns: "repeat(5,1fr)" }}
          >
            {[
              {
                Icon: DollarSign,
                value: `KES ${(stats.total_revenue || 0).toLocaleString()}`,
                label: "Revenue",
                bg: "linear-gradient(135deg,#00c896,#4f8ef7)",
              },
              {
                Icon: ShoppingCart,
                value: stats.total_orders,
                label: "Orders",
                bg: "linear-gradient(135deg,#4f8ef7,#845ef7)",
              },
              {
                Icon: Users,
                value: stats.total_users,
                label: "Users",
                bg: "linear-gradient(135deg,#ff7043,#f72585)",
              },
              {
                Icon: Package,
                value: stats.total_products,
                label: "Products",
                bg: "linear-gradient(135deg,#ffd166,#ff7043)",
              },
              {
                Icon: Star,
                value: stats.total_services,
                label: "Services",
                bg: "linear-gradient(135deg,#845ef7,#f72585)",
              },
            ].map((c, i) => (
              <div key={i} className="stat-card" style={{ background: c.bg }}>
                <c.Icon size={26} style={{ marginBottom: 10 }} />
                <div className="stat-value">{c.value}</div>
                <div className="stat-label">{c.label}</div>
              </div>
            ))}
          </div>

          <div className="grid-2" style={{ marginBottom: 18 }}>
            {/* Orders breakdown — real data */}
            <div className="card">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontWeight: 900,
                  fontSize: 15,
                  marginBottom: 14,
                }}
              >
                <TrendingUp size={16} color="#4f8ef7" /> Order Breakdown
              </div>
              {(stats.orders_by_status || []).length === 0 && (
                <div className="empty-state" style={{ padding: "20px 0" }}>
                  <p>No orders yet</p>
                </div>
              )}
              {(stats.orders_by_status || []).map((s, i) => {
                const pct = stats.total_orders
                  ? Math.round((s.count / stats.total_orders) * 100)
                  : 0;
                return (
                  <div key={i} style={{ marginBottom: 12 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 13,
                        fontWeight: 700,
                        marginBottom: 4,
                      }}
                    >
                      <span>{s.status}</span>
                      <span
                        style={{
                          color: STATUS_COLORS[i % STATUS_COLORS.length],
                        }}
                      >
                        {s.count} ({pct}%)
                      </span>
                    </div>
                    <div
                      style={{
                        height: 7,
                        background: "#f0f4ff",
                        borderRadius: 10,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${pct}%`,
                          background: STATUS_COLORS[i % STATUS_COLORS.length],
                          borderRadius: 10,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Top products — real data from DB */}
            <div className="card">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontWeight: 900,
                  fontSize: 15,
                  marginBottom: 14,
                }}
              >
                <Package size={16} color="#4f8ef7" /> Top Products
              </div>
              {(stats.top_products || []).length === 0 && (
                <div className="empty-state" style={{ padding: "20px 0" }}>
                  <p>No product sales data yet</p>
                  <div style={{ fontSize: 12, color: "#6c757d", marginTop: 6 }}>
                    Top products will appear here once orders are placed.
                  </div>
                </div>
              )}
              {(stats.top_products || []).map((p, i) => {
                const maxSales = Math.max(
                  ...(stats.top_products || []).map((x) => x.sales),
                  1,
                );
                const pct = Math.round((p.sales / maxSales) * 100);
                return (
                  <div key={i} style={{ marginBottom: 12 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 13,
                        fontWeight: 700,
                        marginBottom: 4,
                      }}
                    >
                      <span>{p.name}</span>
                      <span style={{ color: "#00c896" }}>{p.sales} sold</span>
                    </div>
                    <div
                      style={{
                        height: 7,
                        background: "#f0f4ff",
                        borderRadius: 10,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${pct}%`,
                          background: "linear-gradient(90deg,#00c896,#4f8ef7)",
                          borderRadius: 10,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="">
              <section className="">
                <CarouselUpdater/>
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
