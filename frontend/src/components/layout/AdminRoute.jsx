import { Navigate } from "react-router-dom";
import PropTypes from "prop-types";
import { useAuth } from "../../context/AuthContext";

export default function AdminRoute({ children }) {
  const { user, loading } = useAuth();

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-midnight">
        <div className="text-center">
          <div className="font-display text-2xl text-acid mb-2">⟳ VERIFYING</div>
          <div className="font-mono text-xs text-smoke">Checking admin access...</div>
        </div>
      </div>
    );
  }

  // If not authenticated, redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If authenticated but NOT an admin, redirect to regular dashboard
  if (!user.is_staff) {
    return <Navigate to="/dashboard" replace />;
  }

  // User is authenticated AND is an admin - render the protected content
  return children;
}

AdminRoute.propTypes = {
  children: PropTypes.node.isRequired,
};