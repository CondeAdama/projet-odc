import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './views/Dashboard';
import Login from './views/Login';
import AdminDashboard from './views/AdminDashboard';
import RhDashboard from './views/RhDashboard';
import EmployeeDashboard from './views/EmployeeDashboard';
import GestionConges from './views/GestionConges';
import GestionPaie from './views/GestionPaie';
import PointageQR from './views/PointageQR';
import VisitsDashboard from './views/VisitsDashboard';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          {/* Routes sécurisées par rôle */}
          <Route path="/dashboard" element={<ProtectedRoute />}>
            <Route element={<Dashboard />}>
              <Route path="employee" element={<EmployeeDashboard />} />
              <Route path="conges" element={<GestionConges />} />
              <Route path="paies" element={<GestionPaie />} />
              
              {/* Protection spécifique par rôle */}
              <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_RH', 'ROLE_RECEPTION']} />}>
                <Route path="pointage" element={<PointageQR />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_RECEPTION']} />}>
                <Route path="visites" element={<VisitsDashboard />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_RH']} />}>
                <Route path="rh" element={<RhDashboard />} />
              </Route>
              
              <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_RH']} />}>
                <Route path="admin" element={<AdminDashboard />} />
              </Route>
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/dashboard/employee" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;