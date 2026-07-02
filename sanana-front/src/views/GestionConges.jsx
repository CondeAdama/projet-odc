import { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, CheckCircle2, XCircle, Clock, Plus, Filter, Search, 
  User, Briefcase, FileText, ChevronRight, AlertCircle, RefreshCw, MessageSquare
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function GestionConges() {
  const { user } = useContext(AuthContext);
  const isRhOrAdmin = user?.role === 'ROLE_RH' || user?.role === 'ROLE_ADMIN';
  const employeId = user?.employeId;

  // Global State
  const [conges, setConges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter/Search State
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Request Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRequest, setNewRequest] = useState({
    typeConge: 'PAYE',
    dateDebut: '',
    dateFin: '',
    motif: '',
    employeId: '' // For HR/Admin use
  });
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  // Treatment State (Approve/Reject Dialog)
  const [treatingConge, setTreatingConge] = useState(null); // Conge object being treated
  const [treatmentAction, setTreatmentAction] = useState(''); // 'APPROUVE' or 'REFUSE'
  const [treatmentComment, setTreatmentComment] = useState('');
  const [treatmentLoading, setTreatmentLoading] = useState(false);

  const [employesList, setEmployesList] = useState([]);

  // Fetch Leaves Data
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (isRhOrAdmin) {
        // Fetch all leave requests and employees list
        const [congesRes, employesRes] = await Promise.all([
          api.get('/conges'),
          api.get('/employes')
        ]);
        setConges(congesRes.data);
        setEmployesList(employesRes.data);
      } else {
        // Fetch personal leaves
        if (employeId) {
          const response = await api.get(`/conges/employe/${employeId}`);
          setConges(response.data);
        } else {
          setError("Impossible de charger vos données : matricule employé introuvable.");
        }
      }
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la récupération des données de congés.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [isRhOrAdmin, employeId]);

  // Calculate duration in days between two dates (inclusive)
  const calculateDays = (start, end) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    startDate.setHours(0,0,0,0);
    endDate.setHours(0,0,0,0);
    if (startDate > endDate) return 0;
    const diffTime = endDate - startDate;
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return isNaN(diffDays) ? 0 : diffDays;
  };

  // Submit Leave Request
  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    if (!newRequest.dateDebut || !newRequest.dateFin) {
      setSubmitError("Veuillez renseigner toutes les dates.");
      return;
    }
    const dDebut = new Date(newRequest.dateDebut);
    const dFin = new Date(newRequest.dateFin);
    dDebut.setHours(0,0,0,0);
    dFin.setHours(0,0,0,0);
    
    if (dDebut > dFin) {
      setSubmitError("La date de début doit être antérieure ou égale à la date de fin.");
      return;
    }

    setSubmitLoading(true);
    setSubmitError(null);
    try {
      const targetEmployeId = isRhOrAdmin ? newRequest.employeId : employeId;
      if (!targetEmployeId) {
        setSubmitError("Veuillez sélectionner un employé.");
        setSubmitLoading(false);
        return;
      }

      // POST /conges/employe/{employeId}
      const response = await api.post(`/conges/employe/${targetEmployeId}`, {
        typeConge: newRequest.typeConge,
        dateDebut: newRequest.dateDebut,
        dateFin: newRequest.dateFin,
        motif: newRequest.motif,
        employe: {
          id: targetEmployeId
        }
      });

      // Insert new request in state (to update list immediately)
      setConges([response.data, ...conges]);
      setIsModalOpen(false);
      // Reset form
      setNewRequest({
        typeConge: 'PAYE',
        dateDebut: '',
        dateFin: '',
        motif: '',
        employeId: ''
      });
    } catch (err) {
      console.error(err);
      setSubmitError(err.response?.data?.message || "Erreur lors de la soumission de la demande.");
    } finally {
      setSubmitLoading(false);
    }
  };

  // Process Leave Request (Approve/Reject)
  const handleProcessRequest = async () => {
    setTreatmentLoading(true);
    try {
      // PUT /conges/{id}/traiter?statut={statut}&commentaire={commentaire}
      const response = await api.put(`/conges/${treatingConge.id}/traiter`, null, {
        params: {
          statut: treatmentAction,
          commentaire: treatmentComment
        }
      });

      // Update state with updated request
      setConges(conges.map(c => c.id === treatingConge.id ? response.data : c));
      setTreatingConge(null);
      setTreatmentComment('');
      setTreatmentAction('');
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la validation du congé.");
    } finally {
      setTreatmentLoading(false);
    }
  };

  // Helper values for Employee Stats
  const stats = (() => {
    if (isRhOrAdmin) {
      const pending = conges.filter(c => c.statut === 'EN_ATTENTE').length;
      const approved = conges.filter(c => c.statut === 'APPROUVE').length;
      const rejected = conges.filter(c => c.statut === 'REFUSE').length;
      return { pending, approved, rejected };
    } else {
      // Calculate approved days
      const taken = conges
        .filter(c => c.statut === 'APPROUVE')
        .reduce((sum, c) => sum + calculateDays(c.dateDebut, c.dateFin), 0);
      const pending = conges.filter(c => c.statut === 'EN_ATTENTE').length;
      const remaining = Math.max(0, 30 - taken); // Standard 30 days yearly
      return { taken, pending, remaining };
    }
  })();

  // Filtered Leave List
  const filteredConges = conges.filter(conge => {
    // 1. Filter by status
    if (statusFilter !== 'ALL' && conge.statut !== statusFilter) {
      return false;
    }
    // 2. Search filter (RH/Admin searches by employee name, Employee searches by motif/type)
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      if (isRhOrAdmin) {
        const empName = `${conge.employe?.prenom || ''} ${conge.employe?.nom || ''}`.toLowerCase();
        return empName.includes(term) || conge.typeConge.toLowerCase().includes(term);
      } else {
        return (
          conge.typeConge.toLowerCase().includes(term) ||
          (conge.motif && conge.motif.toLowerCase().includes(term))
        );
      }
    }
    return true;
  });

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header section with dynamic title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#1D1D1F]">
            {isRhOrAdmin ? 'Gestion des Congés' : 'Mon Espace Congés'}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {isRhOrAdmin 
              ? 'Validez et suivez l’ensemble des demandes de congés de SANANA GROUP.' 
              : 'Gérez vos demandes de congés, consultez votre solde et suivez vos validations.'}
          </p>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={fetchData}
            className="p-3 bg-white/60 border border-black/5 hover:bg-black/5 rounded-[14px] backdrop-blur-xl transition-all"
            title="Rafraîchir"
          >
            <RefreshCw size={18} className={`text-gray-600 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-5 py-3 bg-[#1D1D1F] hover:bg-[#2D2D2F] text-white rounded-[14px] text-sm font-medium shadow-md transition-all"
          >
            <Plus size={18} />
            <span>{isRhOrAdmin ? 'Enregistrer un congé' : 'Demander un congé'}</span>
          </motion.button>
        </div>
      </div>

      {/* Stats Cards Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {isRhOrAdmin ? (
          <>
            {/* Stat Card 1 - Pending */}
            <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full uppercase tracking-wider">En Attente</span>
                <h3 className="text-3xl font-semibold text-[#1D1D1F] pt-2">{stats.pending}</h3>
                <p className="text-xs text-gray-500">Demandes à traiter</p>
              </div>
              <div className="p-4 bg-amber-500/10 rounded-full text-amber-600">
                <Clock size={28} />
              </div>
            </div>
            {/* Stat Card 2 - Approved */}
            <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full uppercase tracking-wider">Validés</span>
                <h3 className="text-3xl font-semibold text-[#1D1D1F] pt-2">{stats.approved}</h3>
                <p className="text-xs text-gray-500">Congés approuvés</p>
              </div>
              <div className="p-4 bg-emerald-500/10 rounded-full text-emerald-600">
                <CheckCircle2 size={28} />
              </div>
            </div>
            {/* Stat Card 3 - Rejected */}
            <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-red-600 bg-red-50 px-2.5 py-1 rounded-full uppercase tracking-wider">Refusés</span>
                <h3 className="text-3xl font-semibold text-[#1D1D1F] pt-2">{stats.rejected}</h3>
                <p className="text-xs text-gray-500">Demandes déclinées</p>
              </div>
              <div className="p-4 bg-red-500/10 rounded-full text-red-600">
                <XCircle size={28} />
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Stat Card 1 - Taken */}
            <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full uppercase tracking-wider">Pris</span>
                <h3 className="text-3xl font-semibold text-[#1D1D1F] pt-2">{stats.taken} Jours</h3>
                <p className="text-xs text-gray-500">Total cumulé cette année</p>
              </div>
              <div className="p-4 bg-indigo-500/10 rounded-full text-indigo-600">
                <CheckCircle2 size={28} />
              </div>
            </div>
            {/* Stat Card 2 - Pending */}
            <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full uppercase tracking-wider font-medium">En cours</span>
                <h3 className="text-3xl font-semibold text-[#1D1D1F] pt-2">{stats.pending}</h3>
                <p className="text-xs text-gray-500">Demandes en attente</p>
              </div>
              <div className="p-4 bg-amber-500/10 rounded-full text-amber-600">
                <Clock size={28} />
              </div>
            </div>
            {/* Stat Card 3 - Remaining */}
            <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full uppercase tracking-wider font-medium font-outfit">Solde Restant</span>
                <h3 className="text-3xl font-semibold text-[#1D1D1F] pt-2">{stats.remaining} Jours</h3>
                <p className="text-xs text-gray-500">Sur un droit annuel de 30j</p>
              </div>
              <div className="p-4 bg-emerald-500/10 rounded-full text-emerald-600">
                <Calendar size={28} />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Main Filter & List Section */}
      <div className="bg-white/60 backdrop-blur-xl border border-white/20 rounded-[24px] shadow-xl overflow-hidden p-6 space-y-6">
        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 bg-black/5 p-1 rounded-[14px] self-start">
            {['ALL', 'EN_ATTENTE', 'APPROUVE', 'REFUSE'].map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-4 py-2 rounded-[10px] text-xs font-semibold tracking-wide transition-all uppercase ${
                  statusFilter === tab 
                    ? 'bg-white text-[#1D1D1F] shadow-sm' 
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {tab === 'ALL' ? 'Tous' : tab === 'EN_ATTENTE' ? 'En attente' : tab === 'APPROUVE' ? 'Approuvés' : 'Refusés'}
              </button>
            ))}
          </div>

          {/* Search input */}
          <div className="relative flex items-center w-full md:max-w-xs">
            <Search className="absolute left-4 text-gray-400" size={16} />
            <input
              type="text"
              placeholder={isRhOrAdmin ? "Rechercher un employé..." : "Rechercher par type..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/5 transition-all text-[#1D1D1F]"
            />
          </div>
        </div>

        {/* Leaves Table/List */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <RefreshCw className="animate-spin text-gray-400" size={32} />
            <p className="text-sm text-gray-500">Chargement des demandes de congés...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-16 text-center max-w-sm mx-auto gap-3 text-red-500">
            <AlertCircle size={36} />
            <p className="font-medium text-sm">{error}</p>
            <button 
              onClick={fetchData}
              className="px-4 py-2 bg-red-50 border border-red-200 text-red-600 rounded-[12px] text-xs font-semibold mt-2"
            >
              Réessayer
            </button>
          </div>
        ) : filteredConges.length === 0 ? (
          <div className="text-center py-16 bg-[#F5F5F7]/30 border border-dashed border-black/5 rounded-[18px]">
            <Calendar className="mx-auto text-gray-300 mb-3" size={40} />
            <p className="text-sm text-gray-500 font-medium">Aucune demande de congé trouvée</p>
            <p className="text-xs text-gray-400 mt-1">Les éléments correspondants apparaîtront ici.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-black/5 text-gray-400 text-[11px] font-semibold uppercase tracking-wider">
                  {isRhOrAdmin && <th className="pb-3 pt-2">Collaborateur</th>}
                  <th className="pb-3 pt-2">Type</th>
                  <th className="pb-3 pt-2">Dates & Durée</th>
                  <th className="pb-3 pt-2">Motif</th>
                  <th className="pb-3 pt-2">Statut</th>
                  <th className="pb-3 pt-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 text-sm">
                <AnimatePresence initial={false}>
                  {filteredConges.map((conge) => {
                    const duration = calculateDays(conge.dateDebut, conge.dateFin);
                    return (
                      <motion.tr
                        key={conge.id}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="group hover:bg-[#F5F5F7]/35 transition-colors"
                      >
                        {isRhOrAdmin && (
                          <td className="py-4 font-medium text-[#1D1D1F]">
                            <div className="flex items-center gap-3">
                              {conge.employe?.photoUrl ? (
                                <img 
                                  src={conge.employe.photoUrl} 
                                  alt="" 
                                  className="w-8 h-8 rounded-full object-cover border border-black/5"
                                  onError={(e) => { e.target.style.display = 'none'; }}
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center text-gray-600 text-xs font-semibold">
                                  {conge.employe?.prenom[0]}{conge.employe?.nom[0]}
                                </div>
                              )}
                              <div>
                                <div className="text-sm font-medium">{conge.employe?.prenom} {conge.employe?.nom}</div>
                                <div className="text-xs text-gray-400 font-normal">{conge.employe?.poste}</div>
                              </div>
                            </div>
                          </td>
                        )}
                        <td className="py-4">
                          <span className="font-semibold text-xs tracking-wider uppercase px-2.5 py-1 rounded-lg bg-black/5 text-gray-700">
                            {conge.typeConge}
                          </span>
                        </td>
                        <td className="py-4">
                          <div className="text-xs text-gray-700 font-medium">
                            Du {new Date(conge.dateDebut).toLocaleDateString('fr-FR')}
                          </div>
                          <div className="text-xs text-gray-700 font-medium">
                            au {new Date(conge.dateFin).toLocaleDateString('fr-FR')}
                          </div>
                          <div className="text-xs text-gray-400 mt-1 font-semibold">
                            {duration} {duration > 1 ? 'jours' : 'jour'}
                          </div>
                        </td>
                        <td className="py-4 max-w-xs">
                          <p className="text-xs text-gray-500 line-clamp-2" title={conge.motif}>
                            {conge.motif || <em className="text-gray-300">Aucun motif fourni</em>}
                          </p>
                        </td>
                        <td className="py-4">
                          <div className="flex flex-col gap-1 items-start">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                              conge.statut === 'APPROUVE' 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                : conge.statut === 'REFUSE' 
                                ? 'bg-red-50 text-red-700 border border-red-100' 
                                : 'bg-amber-50 text-amber-700 border border-amber-100 animate-pulse'
                            }`}>
                              {conge.statut === 'EN_ATTENTE' && <Clock size={12} />}
                              {conge.statut === 'APPROUVE' && <CheckCircle2 size={12} />}
                              {conge.statut === 'REFUSE' && <XCircle size={12} />}
                              {conge.statut === 'EN_ATTENTE' ? 'En attente' : conge.statut === 'APPROUVE' ? 'Approuvé' : 'Refusé'}
                            </span>
                            {conge.commentaireRh && (
                              <div className="text-[11px] text-gray-400 flex items-start gap-1 max-w-xs mt-1">
                                <MessageSquare size={10} className="mt-0.5 flex-shrink-0" />
                                <span className="italic">"{conge.commentaireRh}"</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-4 text-right">
                          {isRhOrAdmin && conge.statut === 'EN_ATTENTE' ? (
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => {
                                  setTreatingConge(conge);
                                  setTreatmentAction('APPROUVE');
                                }}
                                className="px-3 py-1.5 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 text-xs font-semibold rounded-[8px] transition-all"
                              >
                                Approuver
                              </button>
                              <button
                                onClick={() => {
                                  setTreatingConge(conge);
                                  setTreatmentAction('REFUSE');
                                }}
                                className="px-3 py-1.5 bg-red-500/10 text-red-700 hover:bg-red-500/20 text-xs font-semibold rounded-[8px] transition-all"
                              >
                                Refuser
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-300">—</span>
                          )}
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Floating Apple Modal for new Request */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white/90 backdrop-blur-2xl border border-white/30 rounded-[28px] w-full max-w-md shadow-2xl p-8 space-y-6 overflow-hidden relative"
            >
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-[#1D1D1F]">Demande de Congé</h2>
                <p className="text-xs text-gray-500 mt-1">Renseignez les détails de votre demande ci-dessous.</p>
              </div>

              {submitError && (
                <div className="bg-red-50 border border-red-100 text-red-600 text-xs p-3 rounded-[12px] flex items-start gap-2">
                  <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              <form onSubmit={handleSubmitRequest} className="space-y-4">
                {isRhOrAdmin && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-600">Employé</label>
                    <select
                      required
                      value={newRequest.employeId}
                      onChange={(e) => setNewRequest({ ...newRequest, employeId: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/5"
                    >
                      <option value="">Sélectionner un employé...</option>
                      {employesList.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.prenom} {emp.nom} ({emp.matricule})</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-600">Type de congé</label>
                  <select
                    value={newRequest.typeConge}
                    onChange={(e) => setNewRequest({ ...newRequest, typeConge: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/5"
                  >
                    <option value="PAYE">Congé Payé</option>
                    <option value="MALADIE">Congé Maladie</option>
                    <option value="MATERNITE">Congé Maternité</option>
                    <option value="SANS_SOLDE">Congé Sans Solde</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-600">Date de début</label>
                    <input
                      type="date"
                      required
                      value={newRequest.dateDebut}
                      onChange={(e) => setNewRequest({ ...newRequest, dateDebut: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/5 text-[#1D1D1F]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-600">Date de fin</label>
                    <input
                      type="date"
                      required
                      value={newRequest.dateFin}
                      onChange={(e) => setNewRequest({ ...newRequest, dateFin: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/5 text-[#1D1D1F]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-600">Motif (optionnel)</label>
                  <textarea
                    rows="3"
                    value={newRequest.motif}
                    onChange={(e) => setNewRequest({ ...newRequest, motif: e.target.value })}
                    placeholder="Précisez la raison de votre absence..."
                    className="w-full px-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/5 text-[#1D1D1F] resize-none"
                  ></textarea>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 bg-black/5 hover:bg-black/10 rounded-[12px] text-sm font-semibold transition-all"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={submitLoading}
                    className="flex-1 py-3 bg-[#1D1D1F] hover:bg-[#2D2D2F] text-white rounded-[12px] text-sm font-semibold transition-all flex items-center justify-center gap-2"
                  >
                    {submitLoading ? <RefreshCw className="animate-spin" size={16} /> : 'Soumettre'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Slide-over or Modal for Treatment decisions (Approval / Rejection) */}
      <AnimatePresence>
        {treatingConge && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white/90 backdrop-blur-2xl border border-white/30 rounded-[28px] w-full max-w-md shadow-2xl p-8 space-y-6 overflow-hidden relative"
            >
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-[#1D1D1F]">
                  {treatmentAction === 'APPROUVE' ? 'Approuver la demande' : 'Refuser la demande'}
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Traitement pour {treatingConge.employe?.prenom} {treatingConge.employe?.nom}
                </p>
              </div>

              <div className="p-4 bg-[#F5F5F7]/50 rounded-[14px] border border-black/5 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-gray-500">Type de congé :</span>
                  <span className="font-bold text-gray-700">{treatingConge.typeConge}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-gray-500">Période :</span>
                  <span className="font-bold text-gray-700">
                    Du {new Date(treatingConge.dateDebut).toLocaleDateString()} au {new Date(treatingConge.dateFin).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-gray-500">Durée :</span>
                  <span className="font-bold text-gray-700">
                    {calculateDays(treatingConge.dateDebut, treatingConge.dateFin)} jours
                  </span>
                </div>
                {treatingConge.motif && (
                  <div className="text-xs pt-1 border-t border-black/5 mt-1">
                    <span className="font-semibold text-gray-500 block mb-1">Motif :</span>
                    <span className="text-gray-600 bg-white/40 p-2 rounded-lg block italic">"{treatingConge.motif}"</span>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-600">Commentaire RH (optionnel)</label>
                <textarea
                  rows="3"
                  value={treatmentComment}
                  onChange={(e) => setTreatmentComment(e.target.value)}
                  placeholder="Ajoutez un message explicatif pour le collaborateur..."
                  className="w-full px-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/5 text-[#1D1D1F] resize-none"
                ></textarea>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setTreatingConge(null);
                    setTreatmentComment('');
                    setTreatmentAction('');
                  }}
                  className="flex-1 py-3 bg-black/5 hover:bg-black/10 rounded-[12px] text-sm font-semibold transition-all"
                >
                  Annuler
                </button>
                <button
                  onClick={handleProcessRequest}
                  disabled={treatmentLoading}
                  className={`flex-1 py-3 text-white rounded-[12px] text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                    treatmentAction === 'APPROUVE' 
                      ? 'bg-emerald-600 hover:bg-emerald-700' 
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {treatmentLoading ? (
                    <RefreshCw className="animate-spin" size={16} />
                  ) : (
                    treatmentAction === 'APPROUVE' ? 'Confirmer l\'approbation' : 'Confirmer le refus'
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
