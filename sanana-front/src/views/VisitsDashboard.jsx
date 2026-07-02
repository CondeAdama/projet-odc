import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, RefreshCw, AlertCircle, X, ShieldAlert, BadgeInfo, Play, Square, LogIn, KeySquare } from 'lucide-react';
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

export default function VisitsDashboard() {
  const [visiteurs, setVisiteurs] = useState([]);
  const [cartes, setCartes] = useState([]);
  const [visites, setVisites] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [visiteurModal, setVisiteurModal] = useState(false);
  const [carteModal, setCarteModal] = useState(false);
  const [demarrerModal, setDemarrerModal] = useState(false);

  // Forms
  const [visiteurForm, setVisiteurForm] = useState({ nom: '', prenom: '', contact: '', entreprise: '' });
  const [carteForm, setCarteForm] = useState({ numeroCarte: '' });
  const [visiteForm, setVisiteForm] = useState({ visiteurId: '', carteId: '', motif: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resV, resC, resVi] = await Promise.all([
        api.get('/visites/visiteurs'),
        api.get('/visites/cartes'),
        api.get('/visites')
      ]);
      setVisiteurs(resV.data);
      setCartes(resC.data);
      setVisites(resVi.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateVisiteur = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/visites/visiteurs', visiteurForm);
      setVisiteurs([...visiteurs, res.data]);
      setVisiteurModal(false);
    } catch (err) {
      alert("Erreur lors de la création du visiteur");
    }
  };

  const handleCreateCarte = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/visites/cartes', carteForm);
      setCartes([...cartes, res.data]);
      setCarteModal(false);
    } catch (err) {
      alert("Erreur lors de la création de la carte");
    }
  };

  const handleDemarrerVisite = async (e) => {
    e.preventDefault();
    try {
      const { visiteurId, carteId, motif } = visiteForm;
      const res = await api.post(`/visites/demarrer?visiteurId=${visiteurId}&carteId=${carteId}&motif=${encodeURIComponent(motif)}`);
      setVisites([res.data, ...visites]);
      fetchData(); // refresh to update carte status
      setDemarrerModal(false);
    } catch (err) {
      alert("Erreur lors du démarrage de la visite: " + (err.response?.data?.message || err.message));
    }
  };

  const handleCloturerVisite = async (id) => {
    if(!window.confirm('Voulez-vous clôturer cette visite et libérer la carte ?')) return;
    try {
      await api.put(`/visites/${id}/cloturer`);
      fetchData();
    } catch (err) {
      alert("Erreur lors de la clôture de la visite");
    }
  };

  const cartesDisponibles = cartes.filter(c => c.statut === 'DISPONIBLE');

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-semibold tracking-tight text-[#1D1D1F]">Gestion des Visites</h1>
        <p className="text-gray-500 text-sm mt-1">Enregistrement des visiteurs et assignation des badges.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Visiteurs Panel */}
        <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Visiteurs</h2>
            <button onClick={() => { setVisiteurForm({ nom: '', prenom: '', contact: '', entreprise: '' }); setVisiteurModal(true); }} className="p-2 bg-black/5 hover:bg-black/10 rounded-lg"><Plus size={16} /></button>
          </div>
          <div className="overflow-y-auto max-h-60 space-y-2">
            {visiteurs.map(v => (
              <div key={v.id} className="p-3 bg-white/50 border border-black/5 rounded-[12px] text-sm">
                <p className="font-semibold">{v.prenom} {v.nom}</p>
                <p className="text-xs text-gray-500">{v.contact} • {v.entreprise || 'Particulier'}</p>
              </div>
            ))}
            {visiteurs.length === 0 && <p className="text-xs text-gray-400 text-center py-4">Aucun visiteur</p>}
          </div>
        </div>

        {/* Cartes Panel */}
        <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Cartes / Badges</h2>
            <button onClick={() => { setCarteForm({ numeroCarte: '' }); setCarteModal(true); }} className="p-2 bg-black/5 hover:bg-black/10 rounded-lg"><Plus size={16} /></button>
          </div>
          <div className="overflow-y-auto max-h-60 space-y-2">
            {cartes.map(c => (
              <div key={c.id} className="p-3 bg-white/50 border border-black/5 rounded-[12px] text-sm flex justify-between items-center">
                <span className="font-mono font-semibold">{c.numeroCarte}</span>
                <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${c.statut === 'DISPONIBLE' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{c.statut}</span>
              </div>
            ))}
            {cartes.length === 0 && <p className="text-xs text-gray-400 text-center py-4">Aucune carte</p>}
          </div>
        </div>

        {/* Actions Panel */}
        <div className="bg-[#1D1D1F] p-6 rounded-[24px] shadow-xl text-white flex flex-col justify-center gap-4">
           <h2 className="text-lg font-semibold text-center mb-2">Nouvelle Visite</h2>
           <button 
             onClick={() => { setVisiteForm({ visiteurId: '', carteId: '', motif: '' }); setDemarrerModal(true); }}
             className="w-full py-4 bg-white text-black font-semibold rounded-[16px] flex items-center justify-center gap-2 hover:bg-gray-100 transition-all"
           >
             <Play size={18} /> Démarrer une visite
           </button>
        </div>
      </div>

      {/* Visites Actives/Terminées */}
      <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">Historique des visites</h2>
          <button onClick={fetchData} className="p-2 bg-black/5 hover:bg-black/10 rounded-lg"><RefreshCw size={16} className={loading ? 'animate-spin' : ''}/></button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-black/5 text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                <th className="pb-3">Visiteur</th>
                <th className="pb-3">Motif</th>
                <th className="pb-3">Carte</th>
                <th className="pb-3">Entrée</th>
                <th className="pb-3">Sortie</th>
                <th className="pb-3">Statut</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 text-sm">
              {visites.map(v => (
                <tr key={v.id} className="hover:bg-[#F5F5F7]/40 transition-colors">
                  <td className="py-4 font-semibold">{v.visiteur?.prenom} {v.visiteur?.nom}</td>
                  <td className="py-4 text-gray-600">{v.motif}</td>
                  <td className="py-4 font-mono text-xs">{v.carteVisite?.numeroCarte}</td>
                  <td className="py-4 text-xs">{new Date(v.dateHeureEntree).toLocaleString()}</td>
                  <td className="py-4 text-xs">{v.dateHeureSortie ? new Date(v.dateHeureSortie).toLocaleString() : '-'}</td>
                  <td className="py-4">
                    <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold ${v.statut === 'EN_COURS' ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-700'}`}>
                      {v.statut.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    {v.statut === 'EN_COURS' && (
                      <button onClick={() => handleCloturerVisite(v.id)} className="px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 font-semibold text-xs rounded-lg flex items-center gap-1 ml-auto">
                        <Square size={12} fill="currentColor" /> Clôturer
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {visiteurModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-white p-8 rounded-[24px] w-full max-w-sm">
              <h2 className="text-xl font-semibold mb-4">Nouveau Visiteur</h2>
              <form onSubmit={handleCreateVisiteur} className="space-y-4">
                <InputField label="Prénom" value={visiteurForm.prenom} onChange={e=>setVisiteurForm({...visiteurForm, prenom: e.target.value})} required />
                <InputField label="Nom" value={visiteurForm.nom} onChange={e=>setVisiteurForm({...visiteurForm, nom: e.target.value})} required />
                <InputField label="Contact (Tél / CNI)" value={visiteurForm.contact} onChange={e=>setVisiteurForm({...visiteurForm, contact: e.target.value})} required />
                <InputField label="Entreprise (Optionnel)" value={visiteurForm.entreprise} onChange={e=>setVisiteurForm({...visiteurForm, entreprise: e.target.value})} />
                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={()=>setVisiteurModal(false)} className="flex-1 p-3 bg-gray-100 rounded-xl font-semibold text-sm">Annuler</button>
                  <button type="submit" className="flex-1 p-3 bg-black text-white rounded-xl font-semibold text-sm">Enregistrer</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {carteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-white p-8 rounded-[24px] w-full max-w-sm">
              <h2 className="text-xl font-semibold mb-4">Nouvelle Carte</h2>
              <form onSubmit={handleCreateCarte} className="space-y-4">
                <InputField label="Numéro de carte/Badge" value={carteForm.numeroCarte} onChange={e=>setCarteForm({...carteForm, numeroCarte: e.target.value})} required placeholder="Ex: BADGE-001" />
                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={()=>setCarteModal(false)} className="flex-1 p-3 bg-gray-100 rounded-xl font-semibold text-sm">Annuler</button>
                  <button type="submit" className="flex-1 p-3 bg-black text-white rounded-xl font-semibold text-sm">Ajouter</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {demarrerModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-white p-8 rounded-[24px] w-full max-w-sm">
              <h2 className="text-xl font-semibold mb-4">Démarrer une Visite</h2>
              <form onSubmit={handleDemarrerVisite} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Visiteur *</label>
                  <select value={visiteForm.visiteurId} onChange={e=>setVisiteForm({...visiteForm, visiteurId: e.target.value})} required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm">
                    <option value="">Sélectionner...</option>
                    {visiteurs.map(v=><option key={v.id} value={v.id}>{v.prenom} {v.nom}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Carte / Badge *</label>
                  <select value={visiteForm.carteId} onChange={e=>setVisiteForm({...visiteForm, carteId: e.target.value})} required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm">
                    <option value="">Sélectionner...</option>
                    {cartesDisponibles.map(c=><option key={c.id} value={c.id}>{c.numeroCarte}</option>)}
                  </select>
                </div>
                <InputField label="Motif de la visite" value={visiteForm.motif} onChange={e=>setVisiteForm({...visiteForm, motif: e.target.value})} required placeholder="Ex: Entretien d'embauche" />
                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={()=>setDemarrerModal(false)} className="flex-1 p-3 bg-gray-100 rounded-xl font-semibold text-sm">Annuler</button>
                  <button type="submit" className="flex-1 p-3 bg-blue-600 text-white rounded-xl font-semibold text-sm">Démarrer</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
