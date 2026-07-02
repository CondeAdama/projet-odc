import { useState, useEffect, useContext, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Calendar, DollarSign, Download, Printer, User, Briefcase, 
  Search, RefreshCw, AlertCircle, CheckCircle2, ChevronRight, Hash, ShieldAlert
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function GestionPaie() {
  const { user } = useContext(AuthContext);
  const isRhOrAdmin = user?.role === 'ROLE_RH' || user?.role === 'ROLE_ADMIN';
  const employeId = user?.employeId;

  // Global Lists
  const [fiches, setFiches] = useState([]);
  const [employes, setEmployes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form State for generating payroll
  const [selectedEmploye, setSelectedEmploye] = useState('');
  const [selectedContract, setSelectedContract] = useState(null);
  const [contractLoading, setContractLoading] = useState(false);
  const [payMonth, setPayMonth] = useState(new Date().getMonth() + 1);
  const [payYear, setPayYear] = useState(new Date().getFullYear());
  const [genLoading, setGenLoading] = useState(false);
  const [genSuccess, setGenSuccess] = useState(null);
  const [genError, setGenError] = useState(null);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMonth, setFilterMonth] = useState('ALL');
  const [filterYear, setFilterYear] = useState('2026');

  // Detailed Modal State
  const [viewingFiche, setViewingFiche] = useState(null);

  // Print references
  const printRef = useRef(null);

  // Fetch Payroll Data
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (isRhOrAdmin) {
        // Fetch all generated payslips
        const fichesRes = await api.get('/fiches-paie');
        setFiches(fichesRes.data);
        
        // Fetch all employees to populate the generator dropdown
        const employesRes = await api.get('/employes');
        setEmployes(employesRes.data);
      } else {
        // Fetch personal payslips
        if (employeId) {
          const fichesRes = await api.get(`/fiches-paie/employe/${employeId}`);
          setFiches(fichesRes.data);
        } else {
          setError("Impossible de charger les fiches de paie : Profil employé introuvable.");
        }
      }
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la récupération des données de paie.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [isRhOrAdmin, employeId]);

  // Fetch active contract for selected employee (RH view)
  useEffect(() => {
    const fetchContract = async () => {
      if (!selectedEmploye) {
        setSelectedContract(null);
        return;
      }
      setContractLoading(true);
      setSelectedContract(null);
      try {
        const response = await api.get(`/contrats/employe/${selectedEmploye}/actif`);
        setSelectedContract(response.data);
      } catch (err) {
        console.error(err);
        setSelectedContract(null); // No active contract found
      } finally {
        setContractLoading(false);
      }
    };
    fetchContract();
  }, [selectedEmploye]);

  // Generate Payslip Handler
  const handleGeneratePayroll = async (e) => {
    e.preventDefault();
    if (!selectedEmploye) {
      setGenError("Veuillez sélectionner un collaborateur.");
      return;
    }
    if (!selectedContract) {
      setGenError("Impossible de générer le bulletin : ce collaborateur n'a pas de contrat actif.");
      return;
    }

    setGenLoading(true);
    setGenError(null);
    setGenSuccess(null);

    try {
      // POST /fiches-paie/generer?employeId=...&mois=...&annee=...
      const response = await api.post('/fiches-paie/generer', null, {
        params: {
          employeId: selectedEmploye,
          mois: payMonth,
          annee: payYear
        }
      });

      setGenSuccess("Le bulletin de paie a été généré avec succès !");
      setFiches([response.data, ...fiches]);
      
      // Reset Selection
      setSelectedEmploye('');
      setSelectedContract(null);
    } catch (err) {
      console.error(err);
      setGenError(err.response?.data?.message || "Une fiche de paie existe déjà pour cet employé sur cette période.");
    } finally {
      setGenLoading(false);
    }
  };

  // Helper calculation for Stats
  const stats = (() => {
    if (isRhOrAdmin) {
      const totalNet = fiches.reduce((sum, f) => sum + f.salaireNet, 0);
      const totalRts = fiches.reduce((sum, f) => sum + f.impotRts, 0);
      const totalEmployeesPaid = new Set(fiches.map(f => f.employe?.id)).size;
      return { totalNet, totalRts, totalEmployeesPaid };
    } else {
      const totalNet = fiches.reduce((sum, f) => sum + f.salaireNet, 0);
      const lastFiche = fiches[0]; // assumes sorted desc by date
      const lastNet = lastFiche ? lastFiche.salaireNet : 0;
      return { totalNet, lastNet, count: fiches.length };
    }
  })();

  // Filtered List
  const filteredFiches = fiches.filter(fiche => {
    // 1. Month Filter
    if (filterMonth !== 'ALL' && fiche.periodeMois !== parseInt(filterMonth)) {
      return false;
    }
    // 2. Year Filter
    if (filterYear !== 'ALL' && fiche.periodeAnnee !== parseInt(filterYear)) {
      return false;
    }
    // 3. Search Filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      if (isRhOrAdmin) {
        const empName = `${fiche.employe?.prenom || ''} ${fiche.employe?.nom || ''}`.toLowerCase();
        return empName.includes(term) || fiche.employe?.matricule.toLowerCase().includes(term);
      } else {
        return `${fiche.periodeAnnee}-${fiche.periodeMois}`.includes(term);
      }
    }
    return true;
  });

  // French months names list
  const months = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  const getMonthName = (m) => months[m - 1] || '';

  // Trigger browser print
  const handlePrint = () => {
    window.print();
  };

  // Format currency
  const formatCurrency = (val) => {
    if (val === undefined || val === null) return '0 GNF';
    return new Intl.NumberFormat('fr-FR').format(val) + ' GNF';
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Dynamic print-only style sheet to isolate the payslip card when printing */}
      <style>{`
        @media print {
          aside, nav, .no-print, .print\\:hidden {
            display: none !important;
          }
          body * {
            visibility: hidden;
          }
          #print-payslip, #print-payslip * {
            visibility: visible;
          }
          #print-payslip {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            color: black !important;
            box-shadow: none !important;
            border: none !important;
            padding: 2rem !important;
            margin: 0 !important;
          }
        }
      `}</style>

      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#1D1D1F]">
            {isRhOrAdmin ? 'Gestion de la Paie' : 'Mes Fiches de Paie'}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {isRhOrAdmin 
              ? 'Générez les bulletins de paie et suivez la masse salariale mensuelle de SANANA GROUP.' 
              : 'Accédez à votre historique salarial, téléchargez et imprimez vos bulletins de paie.'}
          </p>
        </div>

        <button 
          onClick={fetchData}
          className="p-3 bg-white/60 border border-black/5 hover:bg-black/5 rounded-[14px] backdrop-blur-xl transition-all self-start md:self-auto"
          title="Rafraîchir"
        >
          <RefreshCw size={18} className={`text-gray-600 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Stats Cards Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {isRhOrAdmin ? (
          <>
            {/* Total distributed net */}
            <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full uppercase tracking-wider">Salaires Nets</span>
                <h3 className="text-2xl font-bold text-[#1D1D1F] pt-2">{formatCurrency(stats.totalNet)}</h3>
                <p className="text-xs text-gray-500">Masse salariale nette distribuée</p>
              </div>
              <div className="p-4 bg-emerald-500/10 rounded-full text-emerald-600">
                <DollarSign size={28} />
              </div>
            </div>
            {/* Total RTS Withheld */}
            <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full uppercase tracking-wider">Impôts Retenus (RTS)</span>
                <h3 className="text-2xl font-bold text-[#1D1D1F] pt-2">{formatCurrency(stats.totalRts)}</h3>
                <p className="text-xs text-gray-500">Prélèvements d'impôt (10% Guinée)</p>
              </div>
              <div className="p-4 bg-indigo-500/10 rounded-full text-indigo-600">
                <FileText size={28} />
              </div>
            </div>
            {/* Paid Employees count */}
            <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-[#1D1D1F] bg-black/5 px-2.5 py-1 rounded-full uppercase tracking-wider">Collaborateurs Payés</span>
                <h3 className="text-3xl font-semibold text-[#1D1D1F] pt-2">{stats.totalEmployeesPaid}</h3>
                <p className="text-xs text-gray-500">Employés payés au total</p>
              </div>
              <div className="p-4 bg-black/5 rounded-full text-gray-600">
                <User size={28} />
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Cumulated earnings */}
            <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full uppercase tracking-wider">Cumul Annuel Net</span>
                <h3 className="text-2xl font-bold text-[#1D1D1F] pt-2">{formatCurrency(stats.totalNet)}</h3>
                <p className="text-xs text-gray-500">Net perçu au total</p>
              </div>
              <div className="p-4 bg-emerald-500/10 rounded-full text-emerald-600">
                <DollarSign size={28} />
              </div>
            </div>
            {/* Last salary */}
            <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full uppercase tracking-wider">Dernier Virement</span>
                <h3 className="text-2xl font-bold text-[#1D1D1F] pt-2">{formatCurrency(stats.lastNet)}</h3>
                <p className="text-xs text-gray-500">Montant net du dernier bulletin</p>
              </div>
              <div className="p-4 bg-indigo-500/10 rounded-full text-indigo-600">
                <CheckCircle2 size={28} />
              </div>
            </div>
            {/* Total slips */}
            <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-gray-600 bg-black/5 px-2.5 py-1 rounded-full uppercase tracking-wider">Bulletins Édités</span>
                <h3 className="text-3xl font-semibold text-[#1D1D1F] pt-2">{stats.count}</h3>
                <p className="text-xs text-gray-500">Nombre total de fiches disponibles</p>
              </div>
              <div className="p-4 bg-black/5 rounded-full text-gray-600">
                <FileText size={28} />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Main Grid: HR gets Salary Generator + History, Employee gets History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* RH/Admin View: Left column for generating pay slip */}
        {isRhOrAdmin && (
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-[#1D1D1F] tracking-tight">Calcul du Salaire</h2>
                <p className="text-xs text-gray-500 mt-1">Générez individuellement la fiche de paie mensuelle.</p>
              </div>

              {genSuccess && (
                <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs p-3 rounded-[12px] flex items-start gap-2">
                  <CheckCircle2 size={16} className="flex-shrink-0 mt-0.5" />
                  <span>{genSuccess}</span>
                </div>
              )}

              {genError && (
                <div className="bg-red-50 border border-red-100 text-red-600 text-xs p-3 rounded-[12px] flex items-start gap-2">
                  <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                  <span>{genError}</span>
                </div>
              )}

              <form onSubmit={handleGeneratePayroll} className="space-y-4">
                {/* Employee select */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-600">Collaborateur</label>
                  <select
                    value={selectedEmploye}
                    onChange={(e) => setSelectedEmploye(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/5 text-[#1D1D1F]"
                  >
                    <option value="">Sélectionner un employé...</option>
                    {employes.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.prenom} {emp.nom} ({emp.matricule})</option>
                    ))}
                  </select>
                </div>

                {/* Selected contract preview */}
                {selectedEmploye && (
                  <div className="p-4 bg-[#F5F5F7]/50 rounded-[14px] border border-black/5 text-xs space-y-2">
                    {contractLoading ? (
                      <div className="flex items-center gap-2 text-gray-400 py-1">
                        <RefreshCw className="animate-spin" size={12} />
                        <span>Récupération des clauses contractuelles...</span>
                      </div>
                    ) : selectedContract ? (
                      <>
                        <div className="flex justify-between">
                          <span className="font-semibold text-gray-500">Contrat :</span>
                          <span className="font-bold text-gray-700">{selectedContract.typeContrat} - ACTIF</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-semibold text-gray-500">Salaire de base :</span>
                          <span className="font-bold text-gray-700">{formatCurrency(selectedContract.salaireBase)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-semibold text-gray-500">Indemnités Transport :</span>
                          <span className="font-bold text-gray-700">{formatCurrency(selectedContract.indemniteTransport)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-semibold text-gray-500">Indemnités Logement :</span>
                          <span className="font-bold text-gray-700">{formatCurrency(selectedContract.indemniteLogement)}</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center gap-2 text-red-500 py-1">
                        <ShieldAlert size={14} className="flex-shrink-0" />
                        <span>Aucun contrat actif trouvé. Impossible de calculer la paie.</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Period Select */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-600">Mois</label>
                    <select
                      value={payMonth}
                      onChange={(e) => setPayMonth(parseInt(e.target.value))}
                      className="w-full px-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/5 text-[#1D1D1F]"
                    >
                      {months.map((mName, i) => (
                        <option key={i} value={i + 1}>{mName}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-600">Année</label>
                    <select
                      value={payYear}
                      onChange={(e) => setPayYear(parseInt(e.target.value))}
                      className="w-full px-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/5 text-[#1D1D1F]"
                    >
                      <option value="2026">2026</option>
                      <option value="2027">2027</option>
                    </select>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={genLoading || !selectedContract}
                  className="w-full py-3 bg-[#1D1D1F] hover:bg-[#2D2D2F] text-white rounded-[12px] text-sm font-semibold transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50 disabled:hover:bg-[#1D1D1F]"
                >
                  {genLoading ? <RefreshCw className="animate-spin" size={16} /> : 'Générer le bulletin'}
                </motion.button>
              </form>
            </div>
          </div>
        )}

        {/* Payslips History List */}
        <div className={`space-y-6 ${isRhOrAdmin ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl space-y-6">
            
            {/* Search & filter bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-[#1D1D1F]">Historique des Bulletins</h2>
                <p className="text-xs text-gray-500 mt-1">Liste des fiches de paie générées sur le portail.</p>
              </div>

              <div className="flex flex-wrap gap-3 items-center">
                {/* Search */}
                <div className="relative flex items-center">
                  <Search className="absolute left-3 text-gray-400" size={15} />
                  <input
                    type="text"
                    placeholder={isRhOrAdmin ? "Nom ou Matricule..." : "Rechercher une période..."}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 pr-4 py-2 bg-white/40 border border-black/5 rounded-[10px] text-xs outline-none focus:ring-2 focus:ring-black/5 text-[#1D1D1F] w-40"
                  />
                </div>

                {/* Month filter dropdown */}
                <select
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value)}
                  className="px-3 py-2 bg-white/40 border border-black/5 rounded-[10px] text-xs outline-none text-[#1D1D1F]"
                >
                  <option value="ALL">Tous les mois</option>
                  {months.map((m, i) => (
                    <option key={i} value={i + 1}>{m}</option>
                  ))}
                </select>

                {/* Year filter dropdown */}
                <select
                  value={filterYear}
                  onChange={(e) => setFilterYear(e.target.value)}
                  className="px-3 py-2 bg-white/40 border border-black/5 rounded-[10px] text-xs outline-none text-[#1D1D1F]"
                >
                  <option value="ALL">Toutes années</option>
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                </select>
              </div>
            </div>

            {/* List Table */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <RefreshCw className="animate-spin text-gray-400" size={32} />
                <p className="text-sm text-gray-500">Chargement des fiches de paie...</p>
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
            ) : filteredFiches.length === 0 ? (
              <div className="text-center py-16 bg-[#F5F5F7]/30 border border-dashed border-black/5 rounded-[18px]">
                <FileText className="mx-auto text-gray-300 mb-3" size={40} />
                <p className="text-sm text-gray-500 font-medium">Aucun bulletin de paie disponible</p>
                <p className="text-xs text-gray-400 mt-1">Les bulletins générés pour cette période apparaîtront ici.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-black/5 text-gray-400 text-[10px] font-semibold uppercase tracking-wider">
                      {isRhOrAdmin && <th className="pb-3 pt-2">Collaborateur</th>}
                      <th className="pb-3 pt-2">Période</th>
                      <th className="pb-3 pt-2">Brut</th>
                      <th className="pb-3 pt-2">Net à Payer</th>
                      <th className="pb-3 pt-2">Détails</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 text-sm">
                    <AnimatePresence initial={false}>
                      {filteredFiches.map((fiche) => (
                        <motion.tr
                          key={fiche.id}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="group hover:bg-[#F5F5F7]/35 transition-colors"
                        >
                          {isRhOrAdmin && (
                            <td className="py-4 font-medium text-[#1D1D1F]">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center text-gray-600 text-xs font-semibold">
                                  {fiche.employe?.prenom[0]}{fiche.employe?.nom[0]}
                                </div>
                                <div>
                                  <div className="text-sm font-medium">{fiche.employe?.prenom} {fiche.employe?.nom}</div>
                                  <div className="text-xs text-gray-400 font-normal">{fiche.employe?.matricule}</div>
                                </div>
                              </div>
                            </td>
                          )}
                          <td className="py-4">
                            <span className="font-semibold text-[#1D1D1F]">
                              {getMonthName(fiche.periodeMois)} {fiche.periodeAnnee}
                            </span>
                          </td>
                          <td className="py-4 font-medium text-gray-600">
                            {formatCurrency(fiche.salaireBrut)}
                          </td>
                          <td className="py-4 font-semibold text-emerald-600">
                            {formatCurrency(fiche.salaireNet)}
                          </td>
                          <td className="py-4">
                            <button
                              onClick={() => setViewingFiche(fiche)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black/5 hover:bg-black/10 rounded-[8px] text-xs font-semibold text-gray-700 transition-all"
                            >
                              <FileText size={12} />
                              <span>Consulter</span>
                            </button>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Payslip Detailed Modal & Print Template */}
      <AnimatePresence>
        {viewingFiche && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-[28px] w-full max-w-3xl shadow-2xl overflow-hidden my-8"
            >
              
              {/* Modal controls */}
              <div className="px-8 py-4 bg-[#F5F5F7] border-b border-black/5 flex justify-between items-center no-print">
                <span className="text-xs font-semibold text-gray-500">Visualisation du bulletin</span>
                <div className="flex gap-2">
                  <button
                    onClick={handlePrint}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[#1D1D1F] hover:bg-[#2D2D2F] text-white rounded-[12px] text-xs font-semibold transition-all shadow-sm"
                  >
                    <Printer size={14} />
                    <span>Imprimer</span>
                  </button>
                  <button
                    onClick={() => setViewingFiche(null)}
                    className="px-4 py-2 bg-black/5 hover:bg-black/10 rounded-[12px] text-xs font-semibold transition-all text-gray-700"
                  >
                    Fermer
                  </button>
                </div>
              </div>

              {/* PRINTABLE BULLETIN BODY */}
              <div 
                id="print-payslip" 
                ref={printRef} 
                className="p-10 md:p-12 bg-white text-black font-sans space-y-8"
              >
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b-2 border-black pb-6 gap-4">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-black">SANANA GROUP S.A.R.L</h2>
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">Identité sociale et logistique RH</p>
                    <p className="text-[10px] text-gray-500">Immeuble Sanana, Quartier Almamya, Commune de Kaloum, Conakry</p>
                    <p className="text-[10px] text-gray-500">Guinée | NIF: GN-NIF-2026-B98745</p>
                  </div>
                  <div className="text-left md:text-right border-l-4 border-black pl-4 md:border-l-0 md:border-r-4 md:pr-4 md:pl-0">
                    <h1 className="text-lg font-black tracking-tight uppercase">BULLETIN DE PAIE</h1>
                    <p className="text-sm font-semibold text-gray-800 uppercase mt-1">
                      PÉRIODE : {getMonthName(viewingFiche.periodeMois).toUpperCase()} {viewingFiche.periodeAnnee}
                    </p>
                  </div>
                </div>

                {/* Metadata details block */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs bg-gray-50/50 p-6 rounded-[14px] border border-gray-100">
                  <div className="space-y-2">
                    <h3 className="font-bold text-[11px] border-b border-gray-200 pb-1 text-gray-500 uppercase">COLLABORATEUR</h3>
                    <div><span className="font-semibold text-gray-400">Nom & Prénom : </span> <span className="font-bold text-black uppercase">{viewingFiche.employe?.nom}</span> <span className="font-bold text-black capitalize">{viewingFiche.employe?.prenom}</span></div>
                    <div><span className="font-semibold text-gray-400">Matricule : </span> <span className="font-bold text-black">{viewingFiche.employe?.matricule}</span></div>
                    <div><span className="font-semibold text-gray-400">Département : </span> <span className="text-black font-medium">{viewingFiche.employe?.departement}</span></div>
                    <div><span className="font-semibold text-gray-400">Poste occupé : </span> <span className="text-black font-medium">{viewingFiche.employe?.poste}</span></div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-bold text-[11px] border-b border-gray-200 pb-1 text-gray-500 uppercase">DÉTAILS BULLETIN</h3>
                    <div><span className="font-semibold text-gray-400">Bulletin N° : </span> <span className="font-bold text-black">{viewingFiche.id}</span></div>
                    <div><span className="font-semibold text-gray-400">Date de génération : </span> <span className="text-black font-medium">{new Date(viewingFiche.dateGeneration).toLocaleDateString('fr-FR')}</span></div>
                    <div><span className="font-semibold text-gray-400">Mode de paiement : </span> <span className="text-black font-medium">Virement bancaire</span></div>
                    <div><span className="font-semibold text-gray-400">Organisme social : </span> <span className="text-black font-medium">CNSS (Guinée)</span></div>
                  </div>
                </div>

                {/* Accounting breakdown table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-black text-black font-bold uppercase text-[10px]">
                        <th className="pb-2">Rubrique</th>
                        <th className="pb-2 text-right">Base / Brut</th>
                        <th className="pb-2 text-right">Part Salariale</th>
                        <th className="pb-2 text-right">Retenue (-)</th>
                        <th className="pb-2 text-right">Gain (+)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-[11px]">
                      {/* Salaire brut global (base + indemnités) */}
                      <tr>
                        <td className="py-2.5 font-bold">Salaire Brut Global</td>
                        <td className="py-2.5 text-right font-medium">{formatCurrency(viewingFiche.salaireBrut)}</td>
                        <td className="py-2.5 text-right text-gray-400">—</td>
                        <td className="py-2.5 text-right text-gray-400">—</td>
                        <td className="py-2.5 text-right font-semibold">{formatCurrency(viewingFiche.salaireBrut)}</td>
                      </tr>
                      {/* CNSS Deduction */}
                      <tr>
                        <td className="py-2.5 font-semibold text-gray-700">Cotisation Sociale CNSS (Retenue salariale)</td>
                        <td className="py-2.5 text-right font-medium">{formatCurrency(viewingFiche.salaireBrut)}</td>
                        <td className="py-2.5 text-right text-gray-500">5.00%</td>
                        <td className="py-2.5 text-right text-red-600 font-semibold">{formatCurrency(viewingFiche.cotisationCnss)}</td>
                        <td className="py-2.5 text-right text-gray-400">—</td>
                      </tr>
                      {/* RTS Tax Deduction */}
                      <tr>
                        <td className="py-2.5 font-semibold text-gray-700">Impôt RTS (Retenue Traitements & Salaires)</td>
                        <td className="py-2.5 text-right font-medium">{formatCurrency(viewingFiche.salaireBrut)}</td>
                        <td className="py-2.5 text-right text-gray-500">10.00%</td>
                        <td className="py-2.5 text-right text-red-600 font-semibold">{formatCurrency(viewingFiche.impotRts)}</td>
                        <td className="py-2.5 text-right text-gray-400">—</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Bottom line summary totals */}
                <div className="border-t border-black pt-4 grid grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5 font-medium text-gray-500">
                    <div>Total Brut Imposable :</div>
                    <div>Total des Cotisations & Retenues :</div>
                  </div>
                  <div className="space-y-1.5 text-right font-bold text-black">
                    <div>{formatCurrency(viewingFiche.salaireBrut)}</div>
                    <div>{formatCurrency(Number(viewingFiche.cotisationCnss) + Number(viewingFiche.impotRts))}</div>
                  </div>
                </div>

                {/* Large Net Pay Banner */}
                <div className="bg-black text-white p-5 rounded-[12px] flex justify-between items-center">
                  <span className="font-bold text-xs uppercase tracking-wider">Net à Payer Réel :</span>
                  <span className="text-xl font-black">{formatCurrency(viewingFiche.salaireNet)}</span>
                </div>

                {/* Signature and Verification Footer */}
                <div className="pt-8 border-t border-dashed border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  {/* Security validation */}
                  <div className="flex items-center gap-4">
                    {/* Simulated QR Code */}
                    <div className="w-16 h-16 bg-gray-100 border border-gray-300 rounded-lg p-1.5 flex flex-col justify-between items-center flex-shrink-0">
                      <div className="grid grid-cols-4 gap-0.5 w-full h-full opacity-60">
                        {Array.from({ length: 16 }).map((_, i) => (
                          <div key={i} className={`rounded-[1px] ${i % 3 === 0 || i % 5 === 1 ? 'bg-black' : 'bg-transparent'}`} />
                        ))}
                      </div>
                    </div>
                    <div className="text-[9px] text-gray-500 space-y-0.5">
                      <span className="font-bold text-black block mb-0.5">VÉRIFICATION SÉCURISÉE</span>
                      <div>Token Anti-Fraude :</div>
                      <code className="font-mono text-black font-bold block bg-gray-50 px-1 py-0.5 rounded border">{viewingFiche.qrCodeToken}</code>
                      <div>Validé par l'autorité SANANA GROUP</div>
                    </div>
                  </div>

                  {/* Signature Box */}
                  <div className="text-left md:text-right text-xs">
                    <span className="font-bold text-gray-400 block mb-1">Pour la Direction Générale</span>
                    <span className="font-bold text-black underline block">Service des Ressources Humaines</span>
                    <div className="h-10 mt-2 flex items-center md:justify-end">
                      {/* Simulated stamp/signature */}
                      <span className="border-2 border-dashed border-emerald-500 text-emerald-500 font-bold px-3 py-1 rounded-[6px] text-[10px] transform rotate-3 inline-block">SANANA - PAYÉ</span>
                    </div>
                  </div>
                </div>

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
