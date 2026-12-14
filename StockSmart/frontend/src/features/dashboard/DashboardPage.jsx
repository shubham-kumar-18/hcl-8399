import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiClient } from "../../shared/api/apiClient.js";
import { PageHeader } from "../../shared/ui/PageHeader.jsx";

export function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    apiClient
      .dashboard()
      .then((data) => {
        if (active) setDashboard(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });

    return () => {
      active = false;
    };
  }, []);

  const greeting = dashboard?.userName?.split(" ")[0] ?? "there";

  return (
    <>
      <PageHeader eyebrow="OVERVIEW" title="Dashboard" />
      {error && <div className="alert alert-error">{error}</div>}
      {!dashboard && !error ? (
        <div className="panel loading-panel">Loading your workspace…</div>
      ) : dashboard ? (
        <>
          <section className="welcome-panel">
            <div>
              <span className="eyebrow">YOUR WORKSPACE AT A GLANCE</span>
              <h2>Good to see you, {greeting}.</h2>
              <p>
                Keep your catalog organized and your stock visible across{" "}
                {dashboard.locationsCount} locations.
              </p>
            </div>
            <div aria-hidden="true" className="welcome-art">
              <span />
              <span />
              <span />
            </div>
          </section>
          <section aria-label="Workspace metrics" className="metric-grid">
            <MetricCard
              label="Active products"
              value={dashboard.activeProducts}
              tone="blue"
            />
            <MetricCard
              label="Locations"
              value={dashboard.locationsCount}
              tone="violet"
            />
            <MetricCard
              label="Units on hand"
              value={formatQuantity(dashboard.totalUnits)}
              tone="green"
            />
            <MetricCard
              label="Low stock records"
              value={dashboard.lowStockCount}
              tone="amber"
            />
            <MetricCard
              label="Out of stock"
              value={dashboard.outOfStockCount}
              tone="red"
            />
            <MetricCard
              label="Pending orders"
              value={dashboard.pendingOrders}
              tone="slate"
            />
          </section>
          <section className="quick-start-grid">
            <article className="panel quick-start-card">
              <span className="quick-start-icon">01</span>
              <h3>Build your catalog</h3>
              <p>Add products, prices and categories before recording stock.</p>
              <Link className="text-link" to="/products">
                Open products <span aria-hidden="true">→</span>
              </Link>
            </article>
            <article className="panel quick-start-card quick-start-muted">
              <span className="quick-start-icon">02</span>
              <h3>Continue your setup</h3>
              <p>
                Inventory, locations and purchasing screens will move into this
                frontend next.
              </p>
              <span className="coming-label">IN PROGRESS</span>
            </article>
          </section>
        </>
      ) : null}
    </>
  );
}

function MetricCard({ label, value, tone }) {
  return (
    <article className="panel metric-card">
      <span className={`metric-symbol metric-${tone}`} aria-hidden="true" />
      <p>{label}</p>
      <strong>{value}</strong>
    </article>
  );
}

function formatQuantity(value) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 3 }).format(
    value ?? 0,
  );
}
