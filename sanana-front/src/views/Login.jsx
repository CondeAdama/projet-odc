import { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import { Lock, User, ArrowRight, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function Login() {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Appel à ton API backend
      const response = await api.post('/authentification/login', formData);
      
      // On récupère les données (le backend doit renvoyer token, role, username et employeId)
      const { token, role, username, employeId } = response.data;
      
      const userData = { token, role, username, employeId };
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));

      // Redirection dynamique basée sur la hiérarchie définie dans App.jsx
      if (role === 'ROLE_ADMIN') {
        navigate('/dashboard/admin');
      } else if (role === 'ROLE_RH') {
        navigate('/dashboard/rh');
      } else {
        navigate('/dashboard/employee');
      }

    } catch (err) {
      console.error(err);
      setError('Identifiants invalides ou erreur de connexion');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F5F7] relative overflow-hidden">
      {/* Background elements - Style Apple */}
      <div className="absolute w-[500px] h-[500px] bg-blue-300 rounded-full blur-[150px] opacity-20 -top-20 -left-20" />
      <div className="absolute w-[500px] h-[500px] bg-purple-300 rounded-full blur-[150px] opacity-20 bottom-0 right-0" />

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="mac-frosted p-10 rounded-[24px] w-full max-w-sm z-10 bg-white/60 backdrop-blur-xl border border-white/20 shadow-xl"
      >
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-medium tracking-tight text-[#1D1D1F]">SANANA GROUP</h1>
          <p className="text-sm text-gray-500 mt-2">Accès au portail RH</p>
        </div>
        
        <form onSubmit={handleLogin} className="space-y-5">
          {error && <p className="text-red-500 text-xs text-center bg-red-50 p-2 rounded-lg">{error}</p>}
          
          <div className="relative flex items-center">
            <User className="absolute left-4 text-gray-400" size={18} />
            <input 
              type="text" 
              required 
              placeholder="Identifiant" 
              className="w-full pl-12 pr-4 py-3 bg-white/40 border border-black/5 rounded-[12px] outline-none focus:ring-2 focus:ring-black/5 transition-all" 
              onChange={(e) => setFormData({...formData, username: e.target.value})} 
            />
          </div>
          
          <div className="relative flex items-center">
            <Lock className="absolute left-4 text-gray-400" size={18} />
            <input 
              type="password" 
              required 
              placeholder="Mot de passe" 
              className="w-full pl-12 pr-4 py-3 bg-white/40 border border-black/5 rounded-[12px] outline-none focus:ring-2 focus:ring-black/5 transition-all" 
              onChange={(e) => setFormData({...formData, password: e.target.value})} 
            />
          </div>
          
          <motion.button 
            whileHover={{ scale: 1.02 }} 
            whileTap={{ scale: 0.98 }}
            className="w-full bg-[#1D1D1F] text-white py-3 rounded-[12px] font-medium flex items-center justify-center gap-2"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : <>Se connecter <ArrowRight size={18} /></>}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}