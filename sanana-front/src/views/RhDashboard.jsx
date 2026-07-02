import { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Calendar, FileText, Clock, CheckCircle2, XCircle, RefreshCw,
  AlertCircle, TrendingUp, Activity, UserCheck, UserX, Briefcase,
  ArrowRight, ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const months = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

const formatCurrency = (val) => {
  if (val === undefined || val === null) return '0 GNF';
  return new Intl.NumberFormat('fr-FR').format(val) + ' GNF';
};

export default function RhDashboard() {
  const { user } = useContext(AuthContext);

  const [employes, setEmployes] = useState([]);
  const [conges, setConges] = useState([]);
  const [fiches, setFiches] = useState([]);
  const [presences, setPresences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [empRes, congesRes, fichesRes, presencesRes] = await Promise.allSettled([
        api.get('/employes'),
        api.get('/conges'),
        api.get('/fiches-paie'),
        api.get('/presences/aujourdhui'),
      ]);

      if (empRes.status === 'fulfilled') setEmployes(empRes.value.data);
      if (congesRes.status === 'fulfilled') setConges(congesRes.value.data);
      if (fichesRes.status === 'fulfilled') setFiches(fichesRes.value.data);
      if (presencesRes.status === 'fulfilled') setPresences(presencesRes.value.data);
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement des données.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  // KPIs
  const totalEmployes = employes.filter(e => e.statut === 'ACTIF').length;
  const congesEnAttente = conges.filter(c => c.statut === 'EN_ATTENTE').length;
  const congesApprouves = conges.filter(c => c.statut === 'APPROUVE').length;
  const fichesduMois = fiches.filter(f => f.periodeMois === currentMonth && f.periodeAnnee === currentYear);
  const masseSalariale = fichesduMois.reduce((sum, f) => sum + (f.salaireNet || 0), 0);

  const presentAujourdHui = presences.filter(p => p.statut === 'EN_REGLE').length;
  const retardAujourdHui = presences.filter(p => p.statut === 'RETARD').length;

  // Recent 5 leaves for review
  const congesPending = conges.filter(c => c.statut === 'EN_ATTENTE').slice(0, 5);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <RefreshCw className="animate-spin text-gray-400" size={32} />
        <p className="text-sm text-gray-500">Chargement du tableau de bord RH...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#1D1D1F]">Tableau de Bord RH</h1>
          <p className="text-gray-500 text-sm mt-1">
            Vue d'ensemble des ressources humaines — {months[now.getMonth()]} {now.getFullYear()}
          </p>
        </div>
        <button
          onClick={fetchData}
          className="p-3 bg-white/60 border border-black/5 hover:bg-black/5 rounded-[14px] backdrop-blur-xl transition-all self-start"
          title="Rafraîchir"
        >
          <RefreshCw size={18} className={`text-gray-600 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Stats KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            label: 'Employés Actifs',
            value: totalEmployes,
            subtitle: `Sur ${employes.length} collaborateurs`,
            icon: <Users size={24} />,
            bg: 'bg-blue-500/10 text-blue-600',
          },
          {
            label: 'Congés en Attente',
            value: congesEnAttente,
            subtitle: `${congesApprouves} approuvés`,
            icon: <Clock size={24} />,
            bg: 'bg-amber-500/10 text-amber-600',
          },
          {
            label: 'Bulletins du Mois',
            value: fichesduMois.length,
            subtitle: months[currentMonth - 1],
            icon: <FileText size={24} />,
            bg: 'bg-purple-500/10 text-purple-600',
          },
          {
            label: 'Masse Salariale',
            value: formatCurrency(masseSalariale),
            subtitle: `Net distribué — ${months[currentMonth - 1]}`,
            icon: <TrendingUp size={24} />,
            bg: 'bg-emerald-500/10 text-emerald-600',
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-sm flex items-center justify-between"
          >
            <div className="space-y-1">
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{stat.label}</p>
              <p className="text-xl font-bold text-[#1D1D1F]">{stat.value}</p>
              <p className="text-xs text-gray-400">{stat.subtitle}</p>
            </div>
            <div className={`p-4 rounded-full ${stat.bg}`}>{stat.icon}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Présences du jour */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-1 bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2.5 bg-green-500/10 rounded-xl text-green-600">
              <Activity size={20} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#1D1D1F]">Présences du Jour</h2>
              <p className="text-xs text-gray-500">
                {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
            </div>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <div className="bg-emerald-50 border border-emerald-100 rounded-[14px] p-3 text-center">
              <UserCheck size={20} className="text-emerald-600 mx-auto mb-1" />
              <p className="text-2xl font-bold text-emerald-700">{presentAujourdHui}</p>
              <p className="text-[10px] text-emerald-600 font-semibold uppercase">En règle</p>
            </div>
            <div className="bg-amber-50 border border-amber-100 rounded-[14px] p-3 text-center">
              <UserX size={20} className="text-amber-600 mx-auto mb-1" />
              <p className="text-2xl font-bold text-amber-700">{retardAujourdHui}</p>
              <p className="text-[10px] text-amber-600 font-semibold uppercase">Retard</p>
            </div>
          </div>

          {presences.length > 0 ? (
            <div className="space-y-2 max-h-60 overflow-y-auto scrollbar-thin">
              {presences.slice(0, 8).map(presence => (
                <div
                  key={presence.id}
                  className="flex items-center justify-between p-3 bg-[#F5F5F7]/60 rounded-[12px]"
                >
                  <div className="flex items-center gap-2.5">
                    {presence.employe?.photoUrl ? (
                      <img src={`http://localhost:8080${presence.employe.photoUrl}`} alt={`${presence.employe.prenom} ${presence.employe.nom}`} className="w-7 h-7 rounded-full object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-[#1D1D1F] text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                        {presence.employe?.prenom?.[0]}{presence.employe?.nom?.[0]}
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-medium text-[#1D1D1F]">
                        {presence.employe?.prenom} {presence.employe?.nom}
                      </p>
                      <p className="text-[10px] text-gray-400">
                        Entrée : {presence.heureEntree}
                      </p>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2 py-1 rounded-full font-semibold ${
                    presence.statut === 'EN_REGLE'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}>
                    {presence.statut === 'EN_REGLE' ? 'En règle' : 'Retard'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <Activity size={28} className="mx-auto mb-2 opacity-40" />
              <p className="text-xs">Aucune présence enregistrée aujourd'hui</p>
            </div>
          )}
        </motion.div>

        {/* Congés en attente + Raccourcis */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 space-y-6"
        >
          {/* Congés en attente */}
          <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-600">
                  <Calendar size={20} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#1D1D1F]">Demandes à Traiter</h2>
                  <p className="text-xs text-gray-500">{congesEnAttente} congé{congesEnAttente !== 1 ? 's' : ''} en attente de décision</p>
                </div>
              </div>
              <Link
                to="../conges"
                className="text-xs font-semibold text-gray-500 hover:text-[#1D1D1F] flex items-center gap-1 transition-colors"
              >
                Voir tout <ArrowRight size={14} />
              </Link>
            </div>

            {congesPending.length > 0 ? (
              <div className="space-y-2">
                {congesPending.map(conge => (
                  <div
                    key={conge.id}
                    className="flex items-center justify-between p-4 bg-amber-50/60 border border-amber-100/80 rounded-[16px]"
                  >
                    <div className="flex items-center gap-3">
                      {conge.employe?.photoUrl ? (
                        <img src={`http://localhost:8080${conge.employe.photoUrl}`} alt={`${conge.employe.prenom} ${conge.employe.nom}`} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {conge.employe?.prenom?.[0]}{conge.employe?.nom?.[0]}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-medium text-[#1D1D1F]">
                          {conge.employe?.prenom} {conge.employe?.nom}
                        </p>
                        <p className="text-xs text-gray-500">
                          {conge.typeConge} · {new Date(conge.dateDebut).toLocaleDateString('fr-FR')} → {new Date(conge.dateFin).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full font-semibold animate-pulse">
                      En attente
                    </span>
                  </div>
                ))}
                {congesEnAttente > 5 && (
                  <Link
                    to="../conges"
                    className="block text-center text-xs text-gray-400 hover:text-[#1D1D1F] pt-2 transition-colors"
                  >
                    + {congesEnAttente - 5} autres demandes
                  </Link>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <CheckCircle2 size={28} className="mx-auto mb-2 opacity-40" />
                <p className="text-xs">Aucune demande en attente 🎉</p>
              </div>
            )}
          </div>

          {/* Raccourcis rapides */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Gérer les Employés', desc: 'Ajouter, modifier, archiver', icon: <Users size={20} />, to: '../admin', color: 'from-blue-600 to-indigo-600' },
              { label: 'Gérer les Congés', desc: 'Approuver, refuser', icon: <Calendar size={20} />, to: '../conges', color: 'from-amber-500 to-orange-500' },
              { label: 'Générer les Paies', desc: 'Bulletins mensuels', icon: <FileText size={20} />, to: '../paies', color: 'from-emerald-500 to-green-600' },
            ].map(item => (
              <Link
                key={item.label}
                to={item.to}
                className={`bg-gradient-to-br ${item.color} text-white p-5 rounded-[20px] shadow-md hover:shadow-lg hover:scale-[1.02] transition-all group`}
              >
                <div className="flex items-start justify-between">
                  <div className="p-2 bg-white/20 rounded-xl">{item.icon}</div>
                  <ChevronRight size={16} className="opacity-60 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-sm font-semibold mt-4">{item.label}</p>
                <p className="text-xs text-white/70 mt-0.5">{item.desc}</p>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}