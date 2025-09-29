import { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useAuthStore } from "./stores/authStore";
import LoginPage from "./pages/LoginPage";

// Placeholder components (creeremo dopo)
const SuperAdminDashboard = () => (
  <div className="p-8">
    <h1 className="text-3xl font-bold">🚀 Super Admin Dashboard</h1>
    <p>Gestione ristoranti in arrivo...</p>
    <button
      onClick={() => useAuthStore.getState().logout()}
      className="mt-4 bg-red-500 text-white px-4 py-2 rounded"
    >
      Logout
    </button>
  </div>
);

const AdminDashboard = () => {
  const { user } = useAuthStore();

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">👨‍🍳 Admin Dashboard</h1>
      <p>Benvenuto {user?.nome}!</p>
      <p>Ristorante: {user?.ristorante?.nome}</p>
      <button
        onClick={() => useAuthStore.getState().logout()}
        className="mt-4 bg-red-500 text-white px-4 py-2 rounded"
      >
        Logout
      </button>
    </div>
  );
};

// Protected Route Component
interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string;
}

const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.ruolo !== requiredRole) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

function App() {
  const { initializeAuth, isAuthenticated, user } = useAuthStore();

  // Inizializza auth al caricamento
  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Login Route */}
          <Route
            path="/login"
            element={
              isAuthenticated ? (
                <Navigate
                  to={user?.ruolo === "SuperAdmin" ? "/superadmin" : "/admin"}
                  replace
                />
              ) : (
                <LoginPage />
              )
            }
          />

          {/* Super Admin Routes */}
          <Route
            path="/superadmin"
            element={
              <ProtectedRoute requiredRole="SuperAdmin">
                <SuperAdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="AdminRistorante">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Default redirect */}
          <Route
            path="/"
            element={
              <Navigate
                to={
                  isAuthenticated
                    ? user?.ruolo === "SuperAdmin"
                      ? "/superadmin"
                      : "/admin"
                    : "/login"
                }
                replace
              />
            }
          />

          {/* 404 */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
  