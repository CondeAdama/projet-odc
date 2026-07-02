import { useContext, useEffect, useState } from 'react';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, UserCog, Briefcase, FileText, LogOut, Calendar, Scan, MapPin } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const menuItems = [
  { name: 'Mon espace', path: 'employee', icon: <UserCog size={20} />, roles: ['ROLE_ADMIN', 'ROLE_RH', 'ROLE_EMPLOYE'] },
  { name: 'Pointage QR', path: 'pointage', icon: <Scan size={20} />, roles: ['ROLE_ADMIN', 'ROLE_RH', 'ROLE_RECEPTION'] },
  { name: 'Gestion des Congés', path: 'conges', icon: <Calendar size={20} />, roles: ['ROLE_ADMIN', 'ROLE_RH', 'ROLE_EMPLOYE'] },
  { name: 'Gestion des Paies', path: 'paies', icon: <FileText size={20} />, roles: ['ROLE_ADMIN', 'ROLE_RH', 'ROLE_EMPLOYE'] },
  { name: 'Gestion RH', path: 'rh', icon: <Briefcase size={20} />, roles: ['ROLE_ADMIN', 'ROLE_RH'] },
  { name: 'Gestion des Visites', path: 'visites', icon: <MapPin size={20} />, roles: ['ROLE_ADMIN', 'ROLE_RECEPTION'] },
  { name: 'Administration', path: 'admin', icon: <Users size={20} />, roles: ['ROLE_ADMIN', 'ROLE_RH'] },
];

export default function Dashboard() {
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [employeInfo, setEmployeInfo] = useState(null);

  useEffect(() => {
    if (user?.employeId) {
      api.get(`/employes/id/${user.employeId}`)
        .then(res => setEmployeInfo(res.data))
        .catch(err => console.error("Erreur chargement profil sidebar", err));
    }
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  // Filtrer les menus selon le rôle
  const filteredMenu = menuItems.filter(item => item.roles.includes(user?.role));

  return (
    <div className="flex h-screen bg-[#F5F5F7] print:bg-white">
      {/* Sidebar — masquée à l'impression */}
      <div className="w-64 bg-white/70 backdrop-blur-xl border-r border-black/5 p-6 flex flex-col print:hidden">
        
        {/* User Profile Info */}
        <div className="flex items-center gap-3 mb-8 pb-6 border-b border-black/5">
          {employeInfo?.photoUrl ? (
            <img src={`http://localhost:8080${employeInfo.photoUrl}`} alt="Profile" className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm flex-shrink-0" />
          ) : (
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#1D1D1F] to-[#3D3D3F] text-white flex items-center justify-center text-lg font-bold shadow-sm flex-shrink-0">
              {employeInfo ? `${employeInfo.prenom?.[0] || ''}${employeInfo.nom?.[0] || ''}` : user?.username?.[0]?.toUpperCase() || '?'}
            </div>
          )}
          <div className="overflow-hidden">
            <h2 className="text-sm font-bold text-[#1D1D1F] truncate" title={employeInfo ? `${employeInfo.prenom} ${employeInfo.nom}` : user?.username}>
              {employeInfo ? `${employeInfo.prenom} ${employeInfo.nom}` : user?.username}
            </h2>
            <p className="text-xs text-gray-500 truncate" title={employeInfo?.poste}>{employeInfo?.poste || user?.role?.replace('ROLE_', '')}</p>
          </div>
        </div>

        <nav className="space-y-2 flex-grow">
          {filteredMenu.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-[12px] transition-all ${
                location.pathname.includes(item.path) 
                ? 'bg-[#1D1D1F] text-white shadow-lg' 
                : 'text-gray-600 hover:bg-black/5'
              }`}
            >
              {item.icon}
              <span className="font-medium text-sm">{item.name}</span>
            </Link>
          ))}
        </nav>

        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-[12px] transition-all"
        >
          <LogOut size={20} />
          <span className="text-sm font-medium">Déconnexion</span>
        </button>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <Outlet />
      </main>
    </div>
  );
}