import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, Search, Edit2, Trash2, RefreshCw, AlertCircle, X, ShieldAlert } from 'lucide-react';
import api from '../services/api';

const InputField = ({ label, type = 'text', value, onChange, required = false, placeholder }) => (
  <div className="space-y-1.5">
    <label className="text-xs font-semibold text-gray-600">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      required={required}
      placeholder={placeholder}
      className="w-full px-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/10 text-[#1D1D1F] placeholder-gray-400 transition-all"
    />
  </div>
);

export default function UserManagement({ employes }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const [modal, setModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({
    employeId: '',
    username: '',
    password: '',
    actif: true,
    roles: ['ROLE_EMPLOYE']
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/utilisateurs');
      setUsers(res.data);
    } catch (e) {
      setError('Erreur lors du chargement des utilisateurs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openCreate = () => {
    setForm({ employeId: '', username: '', password: '', actif: true, roles: ['ROLE_EMPLOYE'] });
    setEditingUser(null);
    setSaveError(null);
    setModal('create');
  };

  const openEdit = (u) => {
    let parsedRoles = ['ROLE_EMPLOYE'];
    if (Array.isArray(u.roles)) {
      parsedRoles = u.roles.map(r => typeof r === 'object' ? r.name : r);
    } else if (typeof u.roles === 'string') {
      parsedRoles = [u.roles];
    }
    
    setForm({
      employeId: u.employeId || u.employe?.id || '',
      username: u.username || '',
      password: '',
      actif: u.actif !== undefined ? u.actif : true,
      roles: parsedRoles
    });
    setEditingUser(u);
    setSaveError(null);
    setModal('edit');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    try {
      const payload = {
        ...form,
        employeId: parseInt(form.employeId),
      };
      
      if (editingUser && !payload.password) {
        delete payload.password;
      }
      
      if (editingUser) {
        const res = await api.put(`/utilisateurs/${editingUser.id}`, payload);
        setUsers(users.map(u => u.id === editingUser.id ? res.data : u));
      } else {
        const res = await api.post('/utilisateurs', payload);
        setUsers([res.data, ...users]);
      }
      setModal(false);
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Erreur lors de l\'enregistrement.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActif = async (id, currentActif) => {
    try {
      const res = await api.patch(`/utilisateurs/${id}/statut?actif=${!currentActif}`);
      setUsers(users.map(u => u.id === id ? res.data : u));
    } catch (err) {
      alert('Erreur lors du changement de statut');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cet utilisateur ?')) return;
    try {
      await api.delete(`/utilisateurs/${id}`);
      setUsers(users.filter(u => u.id !== id));
    } catch (err) {
      alert('Erreur lors de la suppression');
    }
  };

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(search.toLowerCase()) || 
    (u.employeNom && u.employeNom.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#1D1D1F]">Gestion des Accès</h2>
          <p className="text-xs text-gray-500 mt-0.5">{users.length} compte(s) utilisateur(s)</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
            <input
              type="text"
              placeholder="Rechercher..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/5 text-[#1D1D1F] w-48"
            />
          </div>
          <button onClick={fetchUsers} className="p-2.5 bg-black/5 hover:bg-black/10 rounded-[12px] transition-all">
            <RefreshCw size={16} className={`text-gray-600 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={openCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#1D1D1F] text-white rounded-[12px] text-sm font-semibold shadow-md"
          >
            <Plus size={16} />Créer Accès
          </motion.button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><RefreshCw className="animate-spin text-gray-300" size={28} /></div>
      ) : error ? (
        <div className="text-center py-10 text-red-500"><AlertCircle size={28} className="mx-auto" /><p>{error}</p></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-black/5 text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                <th className="pb-3">Utilisateur</th>
                <th className="pb-3">Employé Lié</th>
                <th className="pb-3">Rôles</th>
                <th className="pb-3">Statut</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 text-sm">
              {filteredUsers.map(u => (
                <tr key={u.id} className="hover:bg-[#F5F5F7]/40 transition-colors">
                  <td className="py-4 font-semibold text-[#1D1D1F]">{u.username}</td>
                  <td className="py-4 text-gray-600">{u.employePrenom} {u.employeNom}</td>
                  <td className="py-4">
                    <div className="flex gap-1 flex-wrap">
                      {Array.isArray(u.roles) && u.roles.map((r, idx) => {
                        const roleName = typeof r === 'object' ? r.name : r;
                        return (
                          <span key={idx} className="text-[10px] px-2 py-1 rounded bg-indigo-50 text-indigo-700 font-bold border border-indigo-100">{roleName}</span>
                        );
                      })}
                    </div>
                  </td>
                  <td className="py-4">
                    <button 
                      onClick={() => handleToggleActif(u.id, u.actif)}
                      className={`text-xs px-2.5 py-1 rounded-full font-semibold ${u.actif ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}
                    >
                      {u.actif ? 'ACTIF' : 'INACTIF'}
                    </button>
                  </td>
                  <td className="py-4 text-right">
                    <button onClick={() => openEdit(u)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 size={14} /></button>
                    <button onClick={() => handleDelete(u.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-white/95 backdrop-blur-2xl border border-white/30 rounded-[28px] w-full max-w-lg shadow-2xl p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">{modal === 'create' ? 'Nouvel Accès' : 'Modifier Accès'}</h2>
                <button onClick={() => setModal(false)} className="p-2 hover:bg-black/5 rounded-xl"><X size={18} /></button>
              </div>

              {saveError && <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-xl text-xs flex gap-2 items-center"><ShieldAlert size={14} />{saveError}</div>}

              <form onSubmit={handleSave} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-600">Employé lié <span className="text-red-500">*</span></label>
                  <select value={form.employeId} onChange={e => setForm({...form, employeId: e.target.value})} required className="w-full px-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm">
                    <option value="">Sélectionner un employé...</option>
                    {employes.map(emp => <option key={emp.id} value={emp.id}>{emp.prenom} {emp.nom}</option>)}
                  </select>
                </div>
                <InputField label="Nom d'utilisateur (Email)" type="email" value={form.username} onChange={e => setForm({...form, username: e.target.value})} required />
                <InputField label="Mot de passe" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required={modal === 'create'} placeholder={modal === 'edit' ? 'Laisser vide pour ne pas modifier' : ''} />
                
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-600">Rôles <span className="text-red-500">*</span></label>
                  <select multiple value={form.roles} onChange={e => setForm({...form, roles: Array.from(e.target.selectedOptions, option => option.value)})} required className="w-full px-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm h-32">
                    <option value="ROLE_EMPLOYE">Employé (Accès standard)</option>
                    <option value="ROLE_RH">Ressources Humaines</option>
                    <option value="ROLE_ADMIN">Administrateur</option>
                    <option value="ROLE_RECEPTION">Réception</option>
                  </select>
                  <p className="text-[10px] text-gray-500">Maintenez Ctrl (ou Cmd) pour sélectionner plusieurs rôles.</p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setModal(false)} className="flex-1 py-3 bg-black/5 hover:bg-black/10 rounded-[12px] text-sm font-semibold">Annuler</button>
                  <button type="submit" disabled={saving} className="flex-1 py-3 bg-[#1D1D1F] text-white rounded-[12px] text-sm font-semibold">{saving ? 'Enregistrement...' : 'Enregistrer'}</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
