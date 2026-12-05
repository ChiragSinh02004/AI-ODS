import { Navigate } from "react-router-dom";
import PropTypes from "prop-types";
import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-12 text-center font-mono text-acid">⟩ AUTHENTICATING...</div>;
  return user ? children : <Navigate to="/login" replace />;
}

ProtectedRoute.propTypes = { children: PropTypes.node.isRequired };