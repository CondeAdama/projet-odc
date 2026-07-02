import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Scan, MapPin, Search, RefreshCw, CheckCircle2, AlertCircle, Clock, 
  UserCheck, UserX, Activity, ArrowRight, Keyboard, Camera, Smartphone, X
} from 'lucide-react';
import api from '../services/api';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { QRCodeSVG } from 'qrcode.react';

export default function PointageQR() {
  const [locaux, setLocaux] = useState([]);
  const [selectedLocal, setSelectedLocal] = useState('');
  const [matriculeInput, setMatriculeInput] = useState('');
  const [loadingLocaux, setLoadingLocaux] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null); // { success: boolean, message: string }
  const [recentPresences, setRecentPresences] = useState([]);
  const [loadingPresences, setLoadingPresences] = useState(true);
  const [employesList, setEmployesList] = useState([]); // for quick simulator list
  
  const [cameraMode, setCameraMode] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const currentUrl = window.location.href;

  // Fetch initial data
  const fetchData = async () => {
    setLoadingLocaux(true);
    setLoadingPresences(true);
    try {
      const locauxRes = await api.get('/locaux');
      setLocaux(locauxRes.data);
      if (locauxRes.data.length > 0) {
        setSelectedLocal(locauxRes.data[0].id);
      }
      
      const presencesRes = await api.get('/presences/aujourdhui');
      setRecentPresences(presencesRes.data);

      const employesRes = await api.get('/employes');
      setEmployesList(employesRes.data);
    } catch (err) {
      console.error('Error fetching pointage data:', err);
    } finally {
      setLoadingLocaux(false);
      setLoadingPresences(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (cameraMode) {
      const scanner = new Html5QrcodeScanner('reader', {
        qrbox: { width: 250, height: 250 },
        fps: 10,
      });

      scanner.render(
        (decodedText) => {
          scanner.clear();
          setCameraMode(false);
          simulateQuickScan(decodedText);
        },
        (error) => {
          // ignore scanner errors
        }
      );

      return () => {
        scanner.clear().catch(e => console.error("Error clearing scanner", e));
      };
    }
  }, [cameraMode]);

  const refreshPresences = async () => {
    setLoadingPresences(true);
    try {
      const presencesRes = await api.get('/presences/aujourdhui');
      setRecentPresences(presencesRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPresences(false);
    }
  };

  const handleScanSubmit = async (e) => {
    if (e) e.preventDefault();
    const cleanMatricule = matriculeInput.replace(/\s+/g, '');
    if (!cleanMatricule) return;
    if (!selectedLocal) {
      setScanResult({ success: false, message: 'Veuillez sélectionner un local pour le pointage.' });
      return;
    }

    setScanning(true);
    setScanResult(null);

    try {
      const response = await api.post('/presences/scanner', null, {
        params: {
          matricule: cleanMatricule,
          localId: selectedLocal
        }
      });

      setScanResult({
        success: true,
        message: response.data
      });
      setMatriculeInput('');
      refreshPresences();
    } catch (err) {
      console.error(err);
      setScanResult({
        success: false,
        message: err.response?.data?.message || err.response?.data || 'Badge ou matricule inconnu ou déjà pointé.'
      });
    } finally {
      setScanning(false);
    }
  };

  const simulateQuickScan = (matricule) => {
    const cleanMatricule = matricule.replace(/\s+/g, '');
    setMatriculeInput(cleanMatricule);
    setTimeout(() => {
      setScanning(true);
      api.post('/presences/scanner', null, {
        params: {
          matricule: cleanMatricule,
          localId: selectedLocal
        }
      }).then(response => {
        setScanResult({ success: true, message: response.data });
        setMatriculeInput('');
        refreshPresences();
      }).catch(err => {
        setScanResult({
          success: false,
          message: err.response?.data?.message || err.response?.data || 'Erreur lors du scan.'
        });
      }).finally(() => {
        setScanning(false);
      });
    }, 100);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#1D1D1F]">Scanner & Pointage</h1>
          <p className="text-gray-500 text-sm mt-1">Enregistrement des arrivées et départs par QR Code de badge.</p>
        </div>
        <div className="flex items-center gap-3">
          {loadingLocaux ? (
            <span className="text-xs text-gray-400">Chargement des sites...</span>
          ) : (
            <div className="flex items-center gap-2 bg-white/60 border border-black/5 px-4 py-2.5 rounded-[14px] backdrop-blur-xl">
              <MapPin size={16} className="text-gray-500" />
              <select
                value={selectedLocal}
                onChange={e => setSelectedLocal(e.target.value)}
                className="text-sm font-semibold bg-transparent outline-none border-none text-[#1D1D1F]"
              >
                {locaux.map(local => (
                  <option key={local.id} value={local.id}>{local.nomLocal} ({local.ville})</option>
                ))}
              </select>
            </div>
          )}
          <button 
            onClick={() => setShowTransferModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#1D1D1F] hover:bg-[#2D2D2F] text-white rounded-[14px] text-sm font-medium shadow-md transition-all"
          >
            <Smartphone size={16} />
            <span className="hidden sm:inline">Transférer sur Mobile</span>
          </button>
          <button 
            onClick={refreshPresences}
            className="p-3 bg-white/60 border border-black/5 hover:bg-black/5 rounded-[14px] backdrop-blur-xl transition-all"
            title="Rafraîchir les présences"
          >
            <RefreshCw size={18} className={`text-gray-600 ${loadingPresences ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Scanner Input & Simulator */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Scan Interface Card */}
          <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-500/10 rounded-xl text-blue-600">
                <Scan size={20} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#1D1D1F]">Interface de Scan</h2>
                <p className="text-xs text-gray-500">Scannez le badge physique ou simulez le pointage.</p>
              </div>
            </div>

            {/* Scan animation mockup or Real Camera */}
            <div className="w-full min-h-[250px] bg-gradient-to-br from-[#1D1D1F] to-[#3D3D3F] rounded-[18px] relative overflow-hidden flex flex-col items-center justify-center text-white border border-white/10 shadow-inner">
              {cameraMode ? (
                <div id="reader" className="w-full bg-white text-black" />
              ) : (
                <>
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.15),transparent_60%)]" />
                  
                  <button 
                    onClick={() => setCameraMode(true)}
                    className="z-10 flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-[14px] text-sm font-semibold shadow-lg transition-all"
                  >
                    <Camera size={18} />
                    Ouvrir la Caméra
                  </button>

                  <span className="text-[10px] text-white/50 tracking-wider font-mono uppercase mt-4">
                    Caméra désactivée
                  </span>
                </>
              )}
            </div>

            {/* Form for manual input */}
            <form onSubmit={handleScanSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                  <Keyboard size={14} /> Matricule de Badge
                </label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    required
                    placeholder="SNG-2026-..."
                    value={matriculeInput}
                    onChange={e => setMatriculeInput(e.target.value)}
                    className="w-full px-4 py-3 bg-white/40 border border-black/5 rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-black/5 text-[#1D1D1F] font-mono tracking-wider"
                  />
                </div>
              </div>
              
              <button
                type="submit"
                disabled={scanning}
                className="w-full py-3 bg-[#1D1D1F] hover:bg-[#2D2D2F] text-white rounded-[12px] text-sm font-semibold shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {scanning ? <RefreshCw className="animate-spin" size={16} /> : 'Valider le pointage'}
              </button>
            </form>

            {/* Scan results alerts with animations */}
            <AnimatePresence mode="wait">
              {scanResult && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`p-4 rounded-[16px] flex items-start gap-3 border text-xs ${
                    scanResult.success 
                      ? 'bg-emerald-50 border-emerald-100 text-emerald-700' 
                      : 'bg-red-50 border-red-100 text-red-700'
                  }`}
                >
                  {scanResult.success ? (
                    <CheckCircle2 size={16} className="flex-shrink-0 mt-0.5 text-emerald-600" />
                  ) : (
                    <AlertCircle size={16} className="flex-shrink-0 mt-0.5 text-red-600" />
                  )}
                  <div>
                    <span className="font-bold block mb-1">
                      {scanResult.success ? 'Succès de l\'opération' : 'Échec du scan'}
                    </span>
                    <span className="font-medium font-sans">{scanResult.message}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Quick Simulation List */}
          <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl space-y-4">
            <h3 className="text-sm font-semibold text-[#1D1D1F]">Simulateur de Badge Collaborateur</h3>
            <p className="text-xs text-gray-500">Cliquez sur un collaborateur pour simuler un scan de badge instantané.</p>
            
            <div className="space-y-2 max-h-56 overflow-y-auto scrollbar-thin">
              {employesList.map(emp => (
                <button
                  key={emp.id}
                  onClick={() => simulateQuickScan(emp.matricule)}
                  className="w-full flex items-center justify-between p-2.5 bg-[#F5F5F7]/60 hover:bg-[#F5F5F7] rounded-[12px] border border-black/5 text-left transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-black/5 flex items-center justify-center text-[10px] font-bold text-gray-600">
                      {emp.prenom[0]}{emp.nom[0]}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#1D1D1F]">{emp.prenom} {emp.nom}</p>
                      <p className="text-[10px] text-gray-400 font-mono">{emp.matricule}</p>
                    </div>
                  </div>
                  <ArrowRight size={14} className="text-gray-400" />
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Right Side: Today's Presences Logs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl space-y-6">
            
            {/* Top info */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-[#1D1D1F]">Historique des Pointages du Jour</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Liste des pointages enregistrés aujourd'hui en temps réel.
                </p>
              </div>
              <span className="text-xs bg-black/5 px-2.5 py-1 rounded-full font-semibold text-gray-600">
                {recentPresences.length} Pointage{recentPresences.length !== 1 ? 's' : ''}
              </span>
            </div>

            {/* Presences Table */}
            {loadingPresences ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <RefreshCw className="animate-spin text-gray-400" size={32} />
                <p className="text-sm text-gray-500">Chargement de l'historique...</p>
              </div>
            ) : recentPresences.length === 0 ? (
              <div className="text-center py-20 border border-dashed border-black/5 rounded-[18px]">
                <Activity size={36} className="mx-auto text-gray-300 mb-3" />
                <p className="text-sm font-medium text-gray-400">Aucun pointage aujourd'hui</p>
                <p className="text-xs text-gray-400 mt-1">Les collaborateurs apparaîtront au fur et à mesure.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-black/5 text-gray-400 text-[10px] font-semibold uppercase tracking-wider">
                      <th className="pb-3">Collaborateur</th>
                      <th className="pb-3">Site / Local</th>
                      <th className="pb-3">Heure Entrée</th>
                      <th className="pb-3">Heure Sortie</th>
                      <th className="pb-3">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 text-sm">
                    {recentPresences.map(presence => (
                      <tr key={presence.id} className="hover:bg-[#F5F5F7]/40 transition-colors">
                        <td className="py-3">
                          <div className="flex items-center gap-3">
                            {presence.employe?.photoUrl ? (
                              <img src={`http://localhost:8080${presence.employe.photoUrl}`} alt={`${presence.employe.prenom} ${presence.employe.nom}`} className="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-black/10" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                                {presence.employe?.prenom?.[0]}{presence.employe?.nom?.[0]}
                              </div>
                            )}
                            <div>
                              <p className="font-semibold text-[#1D1D1F]">
                                {presence.employe?.prenom} {presence.employe?.nom}
                              </p>
                              <p className="text-[10px] text-gray-400 font-mono">{presence.employe?.matricule}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3">
                          <p className="text-xs font-medium text-gray-700">{presence.local?.nomLocal}</p>
                          <p className="text-[10px] text-gray-400">{presence.local?.ville}</p>
                        </td>
                        <td className="py-3 font-medium text-xs text-gray-700">
                          {presence.heureEntree}
                        </td>
                        <td className="py-3 font-medium text-xs text-gray-700">
                          {presence.heureSortie ? (
                            <span className="text-gray-900 font-semibold">{presence.heureSortie}</span>
                          ) : (
                            <span className="italic text-gray-400">Non signalé</span>
                          )}
                        </td>
                        <td className="py-3">
                          <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold ${
                            presence.statut === 'EN_REGLE' 
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                              : 'bg-amber-50 text-amber-700 border border-amber-100'
                          }`}>
                            {presence.statut === 'EN_REGLE' ? 'En règle' : 'Retard'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Transfer to Mobile Modal */}
      <AnimatePresence>
        {showTransferModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white/95 backdrop-blur-2xl border border-white/30 rounded-[28px] w-full max-w-sm shadow-2xl p-8 text-center space-y-6"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold text-[#1D1D1F]">Scanner avec le mobile</h3>
                <button onClick={() => setShowTransferModal(false)} className="p-2 hover:bg-black/5 rounded-xl transition-all">
                  <X size={18} className="text-gray-500" />
                </button>
              </div>
              
              <p className="text-sm text-gray-500">
                Scannez ce QR Code avec l'appareil photo de votre téléphone pour ouvrir cette interface de pointage.
              </p>

              <div className="flex justify-center p-4 bg-white rounded-2xl border border-black/10 shadow-sm mx-auto w-fit">
                <QRCodeSVG value={currentUrl} size={200} />
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setShowTransferModal(false)} 
                  className="w-full py-3 bg-black/5 hover:bg-black/10 rounded-[12px] text-sm font-semibold"
                >
                  Fermer
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
