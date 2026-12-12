import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function ProtectedRoute({ role, children }) {
  const { user, authLoading } = useAuth();
  if (authLoading) return <div className="d-flex align-items-center justify-content-center min-vh-100"><div className="spinner-border text-primary" role="status" /></div>;
  if (!user) return <Navigate to={"/login/" + role} replace />;
  if (user.role !== role) return <Navigate to={"/" + user.role} replace />;
  return children;
}

export default ProtectedRoute;
