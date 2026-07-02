import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return <div>Chargement...</div>;
  }

  // Si pas d'utilisateur, on renvoie vers le login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Si des rôles spécifiques sont requis et que l'utilisateur n'en a pas
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard/employee" replace />;
  }

  // Si tout est bon, on affiche le contenu (l'Outlet du Dashboard)
  return <Outlet />;
}