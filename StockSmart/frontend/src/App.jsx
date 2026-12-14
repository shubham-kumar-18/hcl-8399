import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./features/auth/AuthProvider.jsx";
import { LoginPage } from "./features/auth/LoginPage.jsx";
import { RegisterPage } from "./features/auth/RegisterPage.jsx";
import { DashboardPage } from "./features/dashboard/DashboardPage.jsx";
import { ProductFormPage } from "./features/products/ProductFormPage.jsx";
import { ProductsPage } from "./features/products/ProductsPage.jsx";
import { InventoryPage } from "./features/inventory/InventoryPage.jsx";
import { LocationsPage } from "./features/locations/LocationsPage.jsx";
import { OrdersPage } from "./features/orders/OrdersPage.jsx";
import { PurchasingPage } from "./features/purchasing/PurchasingPage.jsx";
import { ReportsPage } from "./features/reports/ReportsPage.jsx";
import { SuppliersPage } from "./features/suppliers/SuppliersPage.jsx";
import { AppShell } from "./shared/layout/AppShell.jsx";
import { LoadingScreen } from "./shared/ui/LoadingScreen.jsx";
import { PageErrorBoundary } from "./shared/ui/PageErrorBoundary.jsx";

function ProtectedPage({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen label="Opening your workspace" />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AppShell>
      <PageErrorBoundary>{children}</PageErrorBoundary>
    </AppShell>
  );
}

function HomePage() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen label="Opening your workspace" />;
  }

  return <Navigate to={user ? "/dashboard" : "/login"} replace />;
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedPage>
            <DashboardPage />
          </ProtectedPage>
        }
      />
      <Route
        path="/products"
        element={
          <ProtectedPage>
            <ProductsPage />
          </ProtectedPage>
        }
      />
      <Route
        path="/products/new"
        element={
          <ProtectedPage>
            <ProductFormPage />
          </ProtectedPage>
        }
      />
      <Route
        path="/products/:productId/edit"
        element={
          <ProtectedPage>
            <ProductFormPage />
          </ProtectedPage>
        }
      />
      <Route
        path="/locations"
        element={
          <ProtectedPage>
            <LocationsPage />
          </ProtectedPage>
        }
      />
      <Route
        path="/inventory"
        element={
          <ProtectedPage>
            <InventoryPage />
          </ProtectedPage>
        }
      />
      <Route
        path="/orders"
        element={
          <ProtectedPage>
            <OrdersPage />
          </ProtectedPage>
        }
      />
      <Route
        path="/suppliers"
        element={
          <ProtectedPage>
            <SuppliersPage />
          </ProtectedPage>
        }
      />
      <Route
        path="/purchase-orders"
        element={
          <ProtectedPage>
            <PurchasingPage />
          </ProtectedPage>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedPage>
            <ReportsPage />
          </ProtectedPage>
        }
      />
      <Route path="*" element={<HomePage />} />
    </Routes>
  );
}
