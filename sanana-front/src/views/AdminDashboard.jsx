import { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Plus, Search, Edit2, Trash2, RefreshCw, AlertCircle,
  X, CheckCircle2, Briefcase, Settings, ChevronDown, ShieldAlert,
  Hash, Mail, Phone, Building2, Activity, UserCheck, Printer
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import UserManagement from '../components/UserManagement';
import { QRCodeSVG } from 'qrcode.react';

const TABS = [
  { id: 'employes', label: 'Employés', icon: <Users size={16} /> },
  { id: 'contrats', label: 'Contrats', icon: <Briefcase size={16} /> },
  { id: 'utilisateurs', label: 'Utilisateurs', icon: <UserCheck size={16} /> },
  { id: 'configuration', label: 'Configuration', icon: <Settings size={16} /> },
];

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

export default function AdminDashboard() {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('employes');

  // ===== EMPLOYÉS STATE =====
  const [employes, setEmployes] = useState([]);
  const [empLoading, setEmpLoading] = useState(true);
  const [empError, setEmpError] = useState(null);
  const [empSearch, setEmpSearch] = useState('');

  // Employé Modal
  const [empModal, setEmpModal] = useState(false); // 'create' | 'edit' | false
  const [editingEmp, setEditingEmp] = useState(null);
  const [empForm, setEmpForm] = useState({
    matricule: '', nom: '', prenom: '', email: '', telephone: '',
    dateNaissance: '', departement: '', poste: '', photoUrl: '', statut: 'ACTIF'
  });
  const [empPhotoFile, setEmpPhotoFile] = useState(null);
  const [empSaving, setEmpSaving] = useState(false);
  const [empSaveError, setEmpSaveError] = useState(null);

  // Delete Modal
  const [deletingEmp, setDeletingEmp] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Print Badge
  const [printingEmp, setPrintingEmp] = useState(null);

  // ===== CONTRATS STATE =====
  const [contrats, setContrats] = useState([]);
  const [contratLoading, setContratLoading] = useState(true);
  const [contratError, setContratError] = useState(null);
  const [contratSearch, setContratSearch] = useState('');

  // Contrat Modal
  const [contratModal, setContratModal] = useState(false); // false | 'create' | 'edit'
  const [editingContrat, setEditingContrat] = useState(null);
  const [contratForm, setContratForm] = useState({
    employeId: '', typeContrat: 'CDI', salaireBase: '',
    indemniteTransport: '0', indemniteLogement: '0', autresAvantages: '0',
    dateDebut: '', dateFin: ''
  });
  const [contratSaving, setContratSaving] = useState(false);
  const [contratSaveError, setContratSaveError] = useState(null);

  // Résiliation
  const [resiliatingContrat, setResiliatingContrat] = useState(null);
  const [resiliationLoading, setResiliationLoading] = useState(false);

  // ===== CONFIGURATION STATE =====
  const [config, setConfig] = useState({ nomEntreprise: '', adresse: '', nif: '', telephone: '', email: '' });
  const [configLoading, setConfigLoading] = useState(true);
  const [configSaving, setConfigSaving] = useState(false);
  const [configSuccess, setConfigSuccess] = useState(false);

  // ========== FETCH FUNCTIONS ==========
  const fetchEmployes = async () => {
    setEmpLoading(true);
    setEmpError(null);
    try {
      const res = await api.get('/employes');
      setEmployes(res.data);
    } catch (e) {
      setEmpError('Erreur lors du chargement des employés.');
    } finally {
      setEmpLoading(false);
    }
  };

  const fetchContrats = async () => {
    setContratLoading(true);
    setContratError(null);
    try {
      const res = await api.get('/contrats');
      setContrats(res.data);
    } catch (e) {
      setContratError('Erreur lors du chargement des contrats.');
    } finally {
      setContratLoading(false);
    }
  };

  const fetchConfig = async () => {
    setConfigLoading(true);
    try {
      const res = await api.get('/configuration');
      setConfig(res.data || {});
    } catch (e) {
      console.warn('Config non disponible');
    } finally {
      setConfigLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployes();
    fetchContrats();
    fetchConfig();
  }, []);

  // ========== EMPLOYÉ ACTIONS ==========
  const openCreateEmp = () => {
    setEmpForm({ matricule: '', nom: '', prenom: '', email: '', telephone: '', dateNaissance: '', departement: '', poste: '', photoUrl: '', statut: 'ACTIF' });
    setEmpPhotoFile(null);
    setEditingEmp(null);
    setEmpSaveError(null);
    setEmpModal('create');
  };

  const openEditEmp = (emp) => {
    setEmpForm({
      matricule: emp.matricule || '',
      nom: emp.nom || '',
      prenom: emp.prenom || '',
      email: emp.email || '',
      telephone: emp.telephone || '',
      dateNaissance: emp.dateNaissance || '',
      departement: emp.departement || '',
      poste: emp.poste || '',
      photoUrl: emp.photoUrl || '',
      statut: emp.statut || 'ACTIF',
    });
    setEmpPhotoFile(null);
    setEditingEmp(emp);
    setEmpSaveError(null);
    setEmpModal('edit');
  };

  const handleSaveEmp = async (e) => {
    e.preventDefault();
    setEmpSaving(true);
    setEmpSaveError(null);
    try {
      let uploadedPhotoUrl = empForm.photoUrl;

      if (empPhotoFile) {
        const formData = new FormData();
        formData.append('file', empPhotoFile);
        const uploadRes = await api.post('/employes/upload-photo', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        uploadedPhotoUrl = uploadRes.data; // e.g. /uploads/filename.jpg
      }

      const payload = { 
        ...empForm, 
        photoUrl: uploadedPhotoUrl,
        telephone: (empForm.telephone || '').replace(/\s+/g, '')
      };

      if (editingEmp) {
        const res = await api.put(`/employes/${editingEmp.id}`, payload);
        setEmployes(employes.map(e => e.id === editingEmp.id ? res.data : e));
      } else {
        const res = await api.post('/employes', payload);
        setEmployes([res.data, ...employes]);
      }
      setEmpModal(false);
    } catch (err) {
      setEmpSaveError(err.response?.data?.message || 'Erreur lors de l\'enregistrement.');
    } finally {
      setEmpSaving(false);
    }
  };

  const handleDeleteEmp = async () => {
    setDeleteLoading(true);
    try {
      await api.delete(`/employes/${deletingEmp.id}`);
      setEmployes(employes.filter(e => e.id !== deletingEmp.id));
      setDeletingEmp(null);
    } catch (err) {
      alert('Erreur lors de la suppression : ' + (err.response?.data?.message || err.message));
    } finally {
      setDeleteLoading(false);
    }
  };

  // ========== CONTRAT ACTIONS ==========
  const openCreateContrat = () => {
    setContratForm({ employeId: '', typeContrat: 'CDI', salaireBase: '', indemniteTransport: '0', indemniteLogement: '0', autresAvantages: '0', dateDebut: '', dateFin: '' });
    setEditingContrat(null);
    setContratSaveError(null);
    setContratModal('create');
  };

  const openEditContrat = (contrat) => {
    setContratForm({
      employeId: contrat.employe?.id || '',
      typeContrat: contrat.typeContrat || 'CDI',
      salaireBase: contrat.salaireBase || '',
      indemniteTransport: contrat.indemniteTransport || '0',
      indemniteLogement: contrat.indemniteLogement || '0',
      autresAvantages: contrat.autresAvantages || '0',
      dateDebut: contrat.dateDebut || '',
      dateFin: contrat.dateFin || ''
    });
    setEditingContrat(contrat);
    setContratSaveError(null);
    setContratModal('edit');
  };

  const handleSaveContrat = async (e) => {
    e.preventDefault();
    setContratSaving(true);
    setContratSaveError(null);
    try {
      const payload = {
        ...contratForm,
        employeId: parseInt(contratForm.employeId),
        salaireBase: parseFloat(contratForm.salaireBase) || 0,
        indemniteTransport: parseFloat(contratForm.indemniteTransport) || 0,
        indemniteLogement: parseFloat(contratForm.indemniteLogement) || 0,
        autresAvantages: parseFloat(contratForm.autresAvantages) || 0,
        dateFin: contratForm.dateFin || null,
      };

      if (editingContrat) {
        const res = await api.put(`/contrats/${editingContrat.id}`, payload);
        setContrats(contrats.map(c => c.id === editingContrat.id ? res.data : c));
      } else {
        const res = await api.post('/contrats', payload);
        setContrats([res.data, ...contrats]);
      }
      setContratModal(false);
    } catch (err) {
      setContratSaveError(err.response?.data?.message || 'Erreur lors de la création du contrat.');
    } finally {
      setContratSaving(false);
    }
  };

  const handleResilierContrat = async () => {
    setResiliationLoading(true);
    try {
      await api.put(`/contrats/${resiliatingContrat.id}/resilier`);
      await fetchContrats();
      setResiliatingContrat(null);
    } catch (err) {
      alert('Erreur lors de la résiliation : ' + (err.response?.data?.message || err.message));
    } finally {
      setResiliationLoading(false);
    }
  };

  // ========== CONFIGURATION ACTIONS ==========
  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setConfigSaving(true);
    try {
      await api.put('/configuration', config);
      setConfigSuccess(true);
      setTimeout(() => setConfigSuccess(false), 3000);
    } catch (err) {
      alert('Erreur lors de la mise à jour de la configuration.');
    } finally {
      setConfigSaving(false);
    }
  };

  // Filtered lists
  const filteredEmployes = employes.filter(e => {
    if (!empSearch) return true;
    const t = empSearch.toLowerCase();
    return `${e.prenom} ${e.nom} ${e.matricule} ${e.departement} ${e.poste}`.toLowerCase().includes(t);
  });

  const filteredContrats = contrats.filter(c => {
    if (!contratSearch) return true;
    const t = contratSearch.toLowerCase();
    const empName = `${c.employe?.prenom || ''} ${c.employe?.nom || ''}`;
    return empName.toLowerCase().includes(t) || (c.employe?.matricule || '').toLowerCase().includes(t);
  });

  const formatCurrency = (val) => new Intl.NumberFormat('fr-FR').format(val || 0) + ' GNF';

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-semibold tracking-tight text-[#1D1D1F]">Administration</h1>
        <p className="text-gray-500 text-sm mt-1">Gestion complète des employés, contrats et paramètres de l'entreprise.</p>
      </motion.div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 bg-black/5 p-1 rounded-[16px] self-start w-fit">
        {(() => {
          const filteredTabs = user?.role === 'ROLE_RH' 
            ? TABS.filter(t => t.id === 'employes' || t.id === 'contrats') 
            : TABS;
          
          return filteredTabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-[12px] text-sm font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-white text-[#1D1D1F] shadow-sm'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            {tab.icon}{tab.label}
          </button>
        ))})()}
      </div>

      {/* ======== TAB: EMPLOYÉS ======== */}
      <AnimatePresence mode="wait">
        {activeTab === 'employes' && (
          <motion.div
            key="employes"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl space-y-6"
          >
            {/* Top bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-[#1D1D1F]">Liste des Collaborateurs</h2>
                <p className="text-xs text-gray-500 mt-0.5">{employes.length} employé{employes.length !== 1 ? 's' : ''} enregistré{employes.length !== 1 ? 's' : ''}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input
                    type="text"
                    placeholder="Rechercher..."
                    value={empSearch}
                    onChange={e => setEmpSearch(e.target.value)}
                    className="pl-9 pr-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/5 text-[#1D1D1F] w-48"
                  />
                </div>
                <button onClick={fetchEmployes} className="p-2.5 bg-black/5 hover:bg-black/10 rounded-[12px] transition-all">
                  <RefreshCw size={16} className={`text-gray-600 ${empLoading ? 'animate-spin' : ''}`} />
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={openCreateEmp}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#1D1D1F] text-white rounded-[12px] text-sm font-semibold shadow-md"
                >
                  <Plus size={16} />Ajouter
                </motion.button>
              </div>
            </div>

            {/* Table */}
            {empLoading ? (
              <div className="flex justify-center py-16"><RefreshCw className="animate-spin text-gray-300" size={28} /></div>
            ) : empError ? (
              <div className="text-center py-10 text-red-500 flex flex-col items-center gap-2">
                <AlertCircle size={28} /><p className="text-sm">{empError}</p>
              </div>
            ) : filteredEmployes.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-black/5 rounded-[18px] text-gray-400">
                <Users size={36} className="mx-auto mb-3 opacity-40" />
                <p className="text-sm font-medium">{empSearch ? 'Aucun résultat trouvé' : 'Aucun employé enregistré'}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-black/5 text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                      <th className="pb-3">Collaborateur</th>
                      <th className="pb-3">Département / Poste</th>
                      <th className="pb-3">Contact</th>
                      <th className="pb-3">Statut</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 text-sm">
                    {filteredEmployes.map(emp => (
                      <motion.tr
                        key={emp.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="hover:bg-[#F5F5F7]/40 transition-colors"
                      >
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            {emp.photoUrl ? (
                              <img src={`http://localhost:8080${emp.photoUrl}`} alt={`${emp.prenom} ${emp.nom}`} className="w-9 h-9 rounded-full object-cover flex-shrink-0 border border-black/10" />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                                {emp.prenom?.[0]}{emp.nom?.[0]}
                              </div>
                            )}
                            <div>
                              <p className="font-semibold text-[#1D1D1F]">{emp.prenom} {emp.nom}</p>
                              <p className="text-[11px] text-gray-400 font-mono">{emp.matricule}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4">
                          <p className="text-sm font-medium text-gray-700">{emp.departement}</p>
                          <p className="text-xs text-gray-400">{emp.poste}</p>
                        </td>
                        <td className="py-4">
                          <p className="text-xs text-gray-600">{emp.email}</p>
                          <p className="text-xs text-gray-400">{emp.telephone}</p>
                        </td>
                        <td className="py-4">
                          <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                            emp.statut === 'ACTIF' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
                          }`}>{emp.statut}</span>
                        </td>
                        <td className="py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => setPrintingEmp(emp)}
                              className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-[10px] transition-all"
                              title="Imprimer Badge"
                            >
                              <Printer size={14} />
                            </button>
                            <button
                              onClick={() => openEditEmp(emp)}
                              className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-[10px] transition-all"
                              title="Modifier"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              onClick={() => setDeletingEmp(emp)}
                              className="p-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-[10px] transition-all"
                              title="Supprimer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}

        {/* ======== TAB: CONTRATS ======== */}
        {activeTab === 'contrats' && (
          <motion.div
            key="contrats"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl space-y-6"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-[#1D1D1F]">Gestion des Contrats</h2>
                <p className="text-xs text-gray-500 mt-0.5">{contrats.length} contrat{contrats.length !== 1 ? 's' : ''} enregistré{contrats.length !== 1 ? 's' : ''}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input
                    type="text"
                    placeholder="Rechercher un employé..."
                    value={contratSearch}
                    onChange={e => setContratSearch(e.target.value)}
                    className="pl-9 pr-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/5 text-[#1D1D1F] w-48"
                  />
                </div>
                <button onClick={fetchContrats} className="p-2.5 bg-black/5 hover:bg-black/10 rounded-[12px] transition-all">
                  <RefreshCw size={16} className={`text-gray-600 ${contratLoading ? 'animate-spin' : ''}`} />
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={openCreateContrat}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#1D1D1F] text-white rounded-[12px] text-sm font-semibold shadow-md"
                >
                  <Plus size={16} />Nouveau Contrat
                </motion.button>
              </div>
            </div>

            {contratLoading ? (
              <div className="flex justify-center py-16"><RefreshCw className="animate-spin text-gray-300" size={28} /></div>
            ) : filteredContrats.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-black/5 rounded-[18px] text-gray-400">
                <Briefcase size={36} className="mx-auto mb-3 opacity-40" />
                <p className="text-sm font-medium">Aucun contrat trouvé</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-black/5 text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                      <th className="pb-3">Employé</th>
                      <th className="pb-3">Type</th>
                      <th className="pb-3">Salaire de base</th>
                      <th className="pb-3">Période</th>
                      <th className="pb-3">Statut</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 text-sm">
                    {filteredContrats.map(contrat => (
                      <tr key={contrat.id} className="hover:bg-[#F5F5F7]/40 transition-colors">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            {contrat.employe?.photoUrl ? (
                              <img src={`http://localhost:8080${contrat.employe.photoUrl}`} alt={`${contrat.employe.prenom} ${contrat.employe.nom}`} className="w-8 h-8 rounded-full object-cover border border-black/10" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center text-xs font-bold">
                                {contrat.employe?.prenom?.[0]}{contrat.employe?.nom?.[0]}
                              </div>
                            )}
                            <div>
                              <p className="font-medium text-[#1D1D1F]">{contrat.employe?.prenom} {contrat.employe?.nom}</p>
                              <p className="text-[11px] text-gray-400">{contrat.employe?.matricule}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4">
                          <span className="text-xs font-semibold bg-black/5 px-2.5 py-1 rounded-full">{contrat.typeContrat}</span>
                        </td>
                        <td className="py-4 font-semibold text-emerald-600 text-sm">{formatCurrency(contrat.salaireBase)}</td>
                        <td className="py-4 text-xs text-gray-600">
                          {new Date(contrat.dateDebut).toLocaleDateString('fr-FR')}
                          {contrat.dateFin && ` → ${new Date(contrat.dateFin).toLocaleDateString('fr-FR')}`}
                        </td>
                        <td className="py-4">
                          <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                            contrat.statut === 'ACTIF' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                          }`}>{contrat.statut}</span>
                        </td>
                        <td className="py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditContrat(contrat)}
                              className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-[10px] transition-all"
                              title="Modifier"
                            >
                              <Edit2 size={14} />
                            </button>
                            {contrat.statut === 'ACTIF' && (
                              <button
                                onClick={() => setResiliatingContrat(contrat)}
                                className="text-xs bg-red-50 hover:bg-red-100 text-red-700 px-3 py-1.5 rounded-[8px] font-semibold transition-all"
                              >
                                Résilier
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}

        {/* ======== TAB: CONFIGURATION ======== */}
        {activeTab === 'configuration' && (
          <motion.div
            key="configuration"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl"
          >
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-[#1D1D1F]">Paramètres de l'Entreprise</h2>
              <p className="text-xs text-gray-500 mt-0.5">Informations légales et de contact de SANANA GROUP.</p>
            </div>

            {configSuccess && (
              <div className="mb-4 flex items-center gap-2 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs p-3 rounded-[12px]">
                <CheckCircle2 size={16} />
                <span>Configuration sauvegardée avec succès !</span>
              </div>
            )}

            {configLoading ? (
              <div className="flex justify-center py-8"><RefreshCw className="animate-spin text-gray-400" size={24} /></div>
            ) : (
              <form onSubmit={handleSaveConfig} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <InputField
                  label="Nom de l'entreprise"
                  value={config.nomEntreprise || ''}
                  onChange={e => setConfig({ ...config, nomEntreprise: e.target.value })}
                  required
                  placeholder="Ex: SANANA GROUP S.A.R.L"
                />
                <InputField
                  label="NIF / Numéro fiscal"
                  value={config.nif || ''}
                  onChange={e => setConfig({ ...config, nif: e.target.value })}
                  placeholder="Ex: GN-NIF-2026-B98745"
                />
                <div className="md:col-span-2">
                  <InputField
                    label="Adresse du siège"
                    value={config.adresse || ''}
                    onChange={e => setConfig({ ...config, adresse: e.target.value })}
                    placeholder="Ex: Immeuble Sanana, Quartier Almamya, Conakry"
                  />
                </div>
                <InputField
                  label="Téléphone"
                  value={config.telephone || ''}
                  onChange={e => setConfig({ ...config, telephone: e.target.value })}
                  placeholder="Ex: +224 620 000 000"
                />
                <InputField
                  label="Email de contact"
                  type="email"
                  value={config.email || ''}
                  onChange={e => setConfig({ ...config, email: e.target.value })}
                  placeholder="Ex: rh@sanana-group.gn"
                />

                <div className="md:col-span-2 pt-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={configSaving}
                    className="flex items-center gap-2 px-6 py-3 bg-[#1D1D1F] text-white rounded-[12px] text-sm font-semibold shadow-md disabled:opacity-50"
                  >
                    {configSaving ? <RefreshCw className="animate-spin" size={16} /> : <CheckCircle2 size={16} />}
                    Enregistrer la configuration
                  </motion.button>
                </div>
              </form>
            )}
          </motion.div>
        )}

        {/* ======== TAB: UTILISATEURS ======== */}
        {activeTab === 'utilisateurs' && (
          <UserManagement employes={employes} />
        )}
      </AnimatePresence>

      {/* ===== MODALS ===== */}

      {/* Employé Create/Edit Modal */}
      <AnimatePresence>
        {empModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white/95 backdrop-blur-2xl border border-white/30 rounded-[28px] w-full max-w-lg shadow-2xl p-8 my-8"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-[#1D1D1F]">
                    {empModal === 'create' ? 'Nouvel Employé' : 'Modifier l\'Employé'}
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">Renseignez les informations du collaborateur</p>
                </div>
                <button onClick={() => setEmpModal(false)} className="p-2 hover:bg-black/5 rounded-xl transition-all">
                  <X size={18} className="text-gray-500" />
                </button>
              </div>

              {empSaveError && (
                <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-xs p-3 rounded-[12px]">
                  <AlertCircle size={14} /><span>{empSaveError}</span>
                </div>
              )}

              <form onSubmit={handleSaveEmp} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <InputField label="Matricule" value={empForm.matricule} onChange={e => setEmpForm({...empForm, matricule: e.target.value})} required placeholder="SGR-2026-001" />
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-600">Statut</label>
                    <select value={empForm.statut} onChange={e => setEmpForm({...empForm, statut: e.target.value})} className="w-full px-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/5">
                      <option value="ACTIF">ACTIF</option>
                      <option value="INACTIF">INACTIF</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <InputField label="Prénom" value={empForm.prenom} onChange={e => setEmpForm({...empForm, prenom: e.target.value})} required />
                  <InputField label="Nom de famille" value={empForm.nom} onChange={e => setEmpForm({...empForm, nom: e.target.value})} required />
                </div>
                <InputField label="Email professionnel" type="email" value={empForm.email} onChange={e => setEmpForm({...empForm, email: e.target.value})} required />
                <div className="grid grid-cols-2 gap-4">
                  <InputField label="Téléphone" value={empForm.telephone} onChange={e => setEmpForm({...empForm, telephone: e.target.value})} required placeholder="+224620000000" />
                  <InputField label="Date de naissance" type="date" value={empForm.dateNaissance} onChange={e => setEmpForm({...empForm, dateNaissance: e.target.value})} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <InputField label="Département" value={empForm.departement} onChange={e => setEmpForm({...empForm, departement: e.target.value})} required placeholder="Ex: Finance" />
                  <InputField label="Poste" value={empForm.poste} onChange={e => setEmpForm({...empForm, poste: e.target.value})} required placeholder="Ex: Comptable" />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-600">Photo de profil</label>
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={e => setEmpPhotoFile(e.target.files[0])}
                    className="w-full px-4 py-2 bg-white/40 border border-black/5 rounded-[12px] text-sm text-[#1D1D1F] file:mr-4 file:py-1.5 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  {empForm.photoUrl && !empPhotoFile && (
                    <p className="text-[10px] text-gray-500">Image actuelle : {empForm.photoUrl}</p>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setEmpModal(false)} className="flex-1 py-3 bg-black/5 hover:bg-black/10 rounded-[12px] text-sm font-semibold transition-all">
                    Annuler
                  </button>
                  <button type="submit" disabled={empSaving} className="flex-1 py-3 bg-[#1D1D1F] text-white rounded-[12px] text-sm font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                    {empSaving ? <RefreshCw className="animate-spin" size={15} /> : empModal === 'create' ? 'Créer l\'employé' : 'Enregistrer'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingEmp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white/95 backdrop-blur-2xl border border-white/30 rounded-[28px] w-full max-w-sm shadow-2xl p-8 text-center space-y-5"
            >
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto">
                <Trash2 size={28} className="text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[#1D1D1F]">Supprimer l'employé ?</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Vous allez supprimer <strong>{deletingEmp.prenom} {deletingEmp.nom}</strong>. Cette action est irréversible.
                </p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setDeletingEmp(null)} className="flex-1 py-3 bg-black/5 hover:bg-black/10 rounded-[12px] text-sm font-semibold">
                  Annuler
                </button>
                <button onClick={handleDeleteEmp} disabled={deleteLoading} className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-[12px] text-sm font-semibold flex items-center justify-center gap-2">
                  {deleteLoading ? <RefreshCw className="animate-spin" size={15} /> : 'Confirmer'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Print Badge Modal */}
      <AnimatePresence>
        {printingEmp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white/95 backdrop-blur-2xl border border-white/30 rounded-[28px] w-full max-w-sm shadow-2xl p-8 my-8 flex flex-col items-center text-center relative"
            >
              <button onClick={() => setPrintingEmp(null)} className="absolute top-4 right-4 p-2 hover:bg-black/5 rounded-xl transition-all">
                <X size={18} className="text-gray-500" />
              </button>
              
              <h2 className="text-xl font-semibold tracking-tight text-[#1D1D1F] mb-4">Badge Professionnel</h2>
              
              {/* Badge Preview */}
              <div id="admin-print-badge" className="mx-auto w-[240px] h-[360px] bg-gradient-to-br from-[#1D1D1F] to-[#3D3D3F] text-white rounded-[20px] p-5 shadow-lg flex flex-col items-center justify-between text-center relative overflow-hidden border border-white/10 mb-6">
                <div>
                  <p className="font-bold text-sm tracking-widest">SANANA GROUP</p>
                  <p className="text-[7px] text-white/40 uppercase tracking-widest mt-0.5">Sécurité & Accès</p>
                </div>
                
                {printingEmp.photoUrl ? (
                  <img src={`http://localhost:8080${printingEmp.photoUrl}`} alt="Profile" className="w-16 h-16 rounded-full object-cover border-2 border-white/20" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-white/10 border-2 border-white/20 flex items-center justify-center text-2xl font-bold">
                    {printingEmp.prenom?.[0]}{printingEmp.nom?.[0]}
                  </div>
                )}
                
                <div>
                  <p className="font-bold text-sm uppercase">{printingEmp.prenom} {printingEmp.nom}</p>
                  <p className="text-[9px] text-white/60 mt-0.5">{printingEmp.poste}</p>
                  <span className="text-[8px] bg-white/10 px-2 py-0.5 rounded-full inline-block mt-1 font-mono uppercase">
                    {printingEmp.departement}
                  </span>
                </div>
                
                <div className="space-y-1.5">
                  <div className="w-20 h-20 bg-white p-1.5 rounded-lg flex items-center justify-center mx-auto">
                    <QRCodeSVG value={printingEmp.matricule || 'N/A'} size={68} />
                  </div>
                  <p className="text-[9px] font-mono text-white/50">{printingEmp.matricule}</p>
                </div>
              </div>
              
              <div className="flex gap-3 w-full">
                <button onClick={() => setPrintingEmp(null)} className="flex-1 py-3 bg-black/5 hover:bg-black/10 rounded-[12px] text-sm font-semibold transition-all">
                  Fermer
                </button>
                <button onClick={() => {
                  const printContent = document.getElementById('admin-print-badge').outerHTML;
                  const originalContent = document.body.innerHTML;
                  document.body.innerHTML = `<div style="display:flex; justify-content:center; align-items:center; height:100vh;">${printContent}</div>`;
                  window.print();
                  document.body.innerHTML = originalContent;
                  window.location.reload();
                }} className="flex-1 py-3 bg-[#1D1D1F] text-white rounded-[12px] text-sm font-semibold transition-all flex items-center justify-center gap-2">
                  <Printer size={15} /> Imprimer
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Contrat Create Modal */}
      <AnimatePresence>
        {contratModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white/95 backdrop-blur-2xl border border-white/30 rounded-[28px] w-full max-w-lg shadow-2xl p-8 my-8"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-[#1D1D1F]">
                    {contratModal === 'create' ? 'Nouveau Contrat' : 'Modifier le Contrat'}
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">Renseignez les informations du contrat</p>
                </div>
                <button onClick={() => setContratModal(false)} className="p-2 hover:bg-black/5 rounded-xl transition-all">
                  <X size={18} className="text-gray-500" />
                </button>
              </div>

              {contratSaveError && (
                <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-xs p-3 rounded-[12px]">
                  <AlertCircle size={14} /><span>{contratSaveError}</span>
                </div>
              )}

              <form onSubmit={handleSaveContrat} className="space-y-4">
                {/* Employé select */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-600">Employé <span className="text-red-500">*</span></label>
                  <select
                    value={contratForm.employeId}
                    onChange={e => setContratForm({...contratForm, employeId: e.target.value})}
                    required
                    className="w-full px-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/5"
                  >
                    <option value="">Sélectionner un employé...</option>
                    {employes.map(e => (
                      <option key={e.id} value={e.id}>{e.prenom} {e.nom} ({e.matricule})</option>
                    ))}
                  </select>
                </div>

                {/* Type Contrat */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-600">Type de contrat <span className="text-red-500">*</span></label>
                  <select
                    value={contratForm.typeContrat}
                    onChange={e => setContratForm({...contratForm, typeContrat: e.target.value})}
                    className="w-full px-4 py-2.5 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/5"
                  >
                    <option value="CDI">CDI - Contrat à Durée Indéterminée</option>
                    <option value="CDD">CDD - Contrat à Durée Déterminée</option>
                    <option value="STAGE">Stage</option>
                  </select>
                </div>

                {/* Salaires */}
                <div className="grid grid-cols-2 gap-4">
                  <InputField label="Salaire de base (GNF)" type="number" value={contratForm.salaireBase} onChange={e => setContratForm({...contratForm, salaireBase: e.target.value})} required placeholder="0" />
                  <InputField label="Ind. Transport (GNF)" type="number" value={contratForm.indemniteTransport} onChange={e => setContratForm({...contratForm, indemniteTransport: e.target.value})} placeholder="0" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <InputField label="Ind. Logement (GNF)" type="number" value={contratForm.indemniteLogement} onChange={e => setContratForm({...contratForm, indemniteLogement: e.target.value})} placeholder="0" />
                  <InputField label="Autres Avantages (GNF)" type="number" value={contratForm.autresAvantages} onChange={e => setContratForm({...contratForm, autresAvantages: e.target.value})} placeholder="0" />
                </div>

                {/* Dates */}
                <div className="grid grid-cols-2 gap-4">
                  <InputField label="Date de début" type="date" value={contratForm.dateDebut} onChange={e => setContratForm({...contratForm, dateDebut: e.target.value})} required />
                  <InputField label="Date de fin (CDD)" type="date" value={contratForm.dateFin} onChange={e => setContratForm({...contratForm, dateFin: e.target.value})} />
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setContratModal(false)} className="flex-1 py-3 bg-black/5 hover:bg-black/10 rounded-[12px] text-sm font-semibold">
                    Annuler
                  </button>
                  <button type="submit" disabled={contratSaving} className="flex-1 py-3 bg-[#1D1D1F] text-white rounded-[12px] text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50">
                    {contratSaving ? <RefreshCw className="animate-spin" size={15} /> : contratModal === 'create' ? 'Créer le contrat' : 'Enregistrer'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Résiliation Confirmation Modal */}
      <AnimatePresence>
        {resiliatingContrat && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white/95 backdrop-blur-2xl border border-white/30 rounded-[28px] w-full max-w-sm shadow-2xl p-8 text-center space-y-5"
            >
              <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto">
                <ShieldAlert size={28} className="text-amber-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[#1D1D1F]">Résilier le contrat ?</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Contrat <strong>{resiliatingContrat.typeContrat}</strong> de <strong>{resiliatingContrat.employe?.prenom} {resiliatingContrat.employe?.nom}</strong>.
                  Cette action est irréversible.
                </p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setResiliatingContrat(null)} className="flex-1 py-3 bg-black/5 hover:bg-black/10 rounded-[12px] text-sm font-semibold">
                  Annuler
                </button>
                <button onClick={handleResilierContrat} disabled={resiliationLoading} className="flex-1 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-[12px] text-sm font-semibold flex items-center justify-center gap-2">
                  {resiliationLoading ? <RefreshCw className="animate-spin" size={15} /> : 'Confirmer'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}