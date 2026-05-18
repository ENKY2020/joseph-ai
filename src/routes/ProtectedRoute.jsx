import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, adminOnly = false }) {
  const { authLoading, isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <main className="route-loader">
        <div className="loader-card">
          <div className="loader-mark">J</div>
          <p>Loading Joseph AI...</p>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default ProtectedRoute;