import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthProvider.jsx";
import { Brand } from "../../features/auth/LoginPage.jsx";

const workspaceSections = [
  { label: "Locations", path: "/locations", icon: "locations" },
  { label: "Inventory", path: "/inventory", icon: "inventory" },
  { label: "Orders", path: "/orders", icon: "orders" },
  { label: "Suppliers", path: "/suppliers", icon: "suppliers" },
  { label: "Purchasing", path: "/purchase-orders", icon: "orders" },
  { label: "Reports", path: "/reports", icon: "reports" },
];

export function AppShell({ children }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    try {
      await signOut();
    } finally {
      navigate("/login", { replace: true });
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />
        <div className="workspace-card">
          <span className="eyebrow">WORKSPACE</span>
          <strong title={user?.organizationName}>
            {user?.organizationName}
          </strong>
        </div>
        <nav aria-label="Main navigation" className="main-navigation">
          <NavLink
            className={({ isActive }) => navClassName(isActive)}
            to="/dashboard"
          >
            <NavIcon name="overview" />
            <span>Overview</span>
          </NavLink>
          <NavLink
            className={({ isActive }) => navClassName(isActive)}
            to="/products"
          >
            <NavIcon name="products" />
            <span>Products</span>
          </NavLink>
          {workspaceSections.map((section) => (
            <NavLink
              className={({ isActive }) => navClassName(isActive)}
              key={section.path}
              to={section.path}
            >
              <NavIcon name={section.icon} />
              <span>{section.label}</span>
            </NavLink>
          ))}
          <div className="navigation-divider" />
        </nav>
        <div className="sidebar-footer">
          <span className="avatar">
            {user?.fullName?.charAt(0)?.toUpperCase() ?? "S"}
          </span>
          <div className="user-details">
            <strong>{user?.fullName}</strong>
            <span>{user?.email}</span>
          </div>
          <button
            aria-label="Sign out"
            className="icon-button sign-out-button"
            onClick={handleSignOut}
            title="Sign out"
            type="button"
          >
            <NavIcon name="signout" />
          </button>
        </div>
      </aside>
      <main className="main-content">
        <header className="mobile-header">
          <Brand />
          <button
            className="button button-quiet"
            onClick={handleSignOut}
            type="button"
          >
            Sign out
          </button>
        </header>
        {children}
      </main>
    </div>
  );
}

function navClassName(isActive) {
  return isActive
    ? "navigation-link navigation-link-active"
    : "navigation-link";
}

function NavIcon({ name }) {
  const iconPaths = {
    overview: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z",
    products: "M4 5h16v14H4z M8 9h8 M8 13h8 M8 17h4",
    inventory: "M4 7h16v13H4z M8 7V4h8v3 M8 11h8 M8 15h5",
    locations:
      "M12 21s7-5.3 7-12a7 7 0 1 0-14 0c0 6.7 7 12 7 12z M12 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
    orders: "M5 4h14v17H5z M8 8h8 M8 12h8 M8 16h5",
    suppliers: "M3 8h18v12H3z M7 8V5h10v3 M7 13h10",
    reports: "M4 20V10 M10 20V4 M16 20v-7 M22 20V7",
    signout: "M10 4H5v16h5 M14 8l4 4-4 4 M8 12h10",
  };

  return (
    <svg aria-hidden="true" className="nav-icon" viewBox="0 0 24 24">
      <path d={iconPaths[name] ?? iconPaths.overview} />
    </svg>
  );
}
