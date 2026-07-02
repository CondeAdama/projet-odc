import { useState, useEffect, useContext } from 'react';
import { motion } from 'framer-motion';
import {
  User, Briefcase, Calendar, FileText, Phone, Mail, MapPin, Hash,
  Clock, CheckCircle2, XCircle, TrendingUp, Building2, RefreshCw, AlertCircle,
  QrCode, Printer
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { QRCodeSVG } from 'qrcode.react';

const months = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

const formatCurrency = (val) => {
  if (val === undefined || val === null) return '0 GNF';
  return new Intl.NumberFormat('fr-FR').format(val) + ' GNF';
};

const StatCard = ({ label, value, icon, color = 'blue', subtitle }) => {
  const colors = {
    blue: 'bg-blue-500/10 text-blue-600',
    green: 'bg-emerald-500/10 text-emerald-600',
    amber: 'bg-amber-500/10 text-amber-600',
    purple: 'bg-purple-500/10 text-purple-600',
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-sm flex items-center justify-between"
    >
      <div className="space-y-1">
        <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-bold text-[#1D1D1F]">{value}</p>
        {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
      </div>
      <div className={`p-4 rounded-full ${colors[color]}`}>{icon}</div>
    </motion.div>
  );
};

export default function EmployeeDashboard() {
  const { user } = useContext(AuthContext);
  const employeId = user?.employeId;

  const [employe, setEmploye] = useState(null);
  const [contrat, setContrat] = useState(null);
  const [conges, setConges] = useState([]);
  const [fiches, setFiches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!employeId) {
      setLoading(false);
      return;
    }

    const fetchAll = async () => {
      setLoading(true);
      setError(null);
      try {
        const [empRes, contratRes, congesRes, fichesRes] = await Promise.allSettled([
          api.get(`/employes/id/${employeId}`),
          api.get(`/contrats/employe/${employeId}/actif`),
          api.get(`/conges/employe/${employeId}`),
          api.get(`/fiches-paie/employe/${employeId}`),
        ]);

        if (empRes.status === 'fulfilled') setEmploye(empRes.value.data);
        if (contratRes.status === 'fulfilled') setContrat(contratRes.value.data);
        if (congesRes.status === 'fulfilled') setConges(congesRes.value.data);
        if (fichesRes.status === 'fulfilled') setFiches(fichesRes.value.data);
      } catch (err) {
        console.error(err);
        setError('Erreur lors du chargement de votre profil.');
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [employeId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <RefreshCw className="animate-spin text-gray-400" size={32} />
        <p className="text-sm text-gray-500">Chargement de votre espace...</p>
      </div>
    );
  }

  if (!employeId) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4 text-amber-600">
        <AlertCircle size={36} />
        <p className="text-sm font-medium">Votre compte n'est pas lié à un profil employé.</p>
        <p className="text-xs text-gray-500">Contactez l'administrateur pour associer votre compte.</p>
      </div>
    );
  }

  const congesPris = conges
    .filter(c => c.statut === 'APPROUVE')
    .reduce((sum, c) => {
      const d1 = new Date(c.dateDebut), d2 = new Date(c.dateFin);
      return sum + Math.ceil(Math.abs(d2 - d1) / (1000 * 60 * 60 * 24)) + 1;
    }, 0);
  const congesPending = conges.filter(c => c.statut === 'EN_ATTENTE').length;
  const dernieresFiches = fiches.slice(0, 3);
  const derniereFiche = fiches[0];

  const handlePrintBadge = () => {
    if (!employe) return;
    window.print();
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <style>{`
        @media print {
          aside, nav, .no-print, .print\\:hidden, body > div > div > *:not(#print-badge) {
            display: none !important;
          }
          body * {
            visibility: hidden;
          }
          #print-badge, #print-badge * {
            visibility: visible;
          }
          #print-badge {
            position: absolute;
            left: 50%;
            top: 50%;
            transform: translate(-50%, -50%);
            width: 320px;
            height: 480px;
            background: #1d1d1f !important;
            color: white !important;
            border-radius: 24px !important;
            padding: 24px !important;
            margin: 0 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>
      
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-semibold tracking-tight text-[#1D1D1F]">Mon Espace</h1>
        <p className="text-gray-500 text-sm mt-1">Consultez vos informations personnelles, votre contrat et votre historique.</p>
      </motion.div>

      {/* Profil Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-gradient-to-br from-[#1D1D1F] to-[#3D3D3F] text-white p-8 rounded-[28px] shadow-2xl"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* Avatar */}
          {employe?.photoUrl ? (
            <img src={`http://localhost:8080${employe.photoUrl}`} alt="Profile" className="w-20 h-20 rounded-full object-cover border-2 border-white/20 flex-shrink-0" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-white/10 border-2 border-white/20 flex items-center justify-center text-3xl font-bold text-white flex-shrink-0">
              {employe ? `${employe.prenom?.[0] || ''}${employe.nom?.[0] || ''}` : user?.username?.[0]?.toUpperCase() || '?'}
            </div>
          )}
          {/* Info */}
          <div className="flex-grow">
            <h2 className="text-2xl font-semibold">
              {employe ? `${employe.prenom} ${employe.nom}` : user?.username}
            </h2>
            <p className="text-white/60 text-sm mt-1">{employe?.poste || 'Poste non défini'}</p>
            <div className="flex flex-wrap gap-3 mt-4">
              {employe?.departement && (
                <span className="flex items-center gap-1.5 text-xs bg-white/10 px-3 py-1.5 rounded-full">
                  <Building2 size={12} />{employe.departement}
                </span>
              )}
              {employe?.matricule && (
                <span className="flex items-center gap-1.5 text-xs bg-white/10 px-3 py-1.5 rounded-full">
                  <Hash size={12} />{employe.matricule}
                </span>
              )}
              <span className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full ${
                employe?.statut === 'ACTIF' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
              }`}>
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                {employe?.statut || 'ACTIF'}
              </span>
            </div>
          </div>
          {/* Contacts */}
          {employe && (
            <div className="text-right text-xs text-white/60 space-y-1.5">
              {employe.email && (
                <div className="flex items-center gap-2 justify-end">
                  <span>{employe.email}</span><Mail size={12} />
                </div>
              )}
              {employe.telephone && (
                <div className="flex items-center gap-2 justify-end">
                  <span>{employe.telephone}</span><Phone size={12} />
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>

      {/* Stats KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          label="Congés Pris"
          value={`${congesPris} j`}
          icon={<Calendar size={24} />}
          color="blue"
          subtitle="Jours approuvés"
        />
        <StatCard
          label="Solde Restant"
          value={`${Math.max(0, 30 - congesPris)} j`}
          icon={<CheckCircle2 size={24} />}
          color="green"
          subtitle="Sur 30 jours annuels"
        />
        <StatCard
          label="En Attente"
          value={congesPending}
          icon={<Clock size={24} />}
          color="amber"
          subtitle="Demandes en cours"
        />
        <StatCard
          label="Dernier Salaire Net"
          value={derniereFiche ? formatCurrency(derniereFiche.salaireNet) : '—'}
          icon={<TrendingUp size={24} />}
          color="purple"
          subtitle={derniereFiche ? `${months[derniereFiche.periodeMois - 1]} ${derniereFiche.periodeAnnee}` : 'Aucun bulletin'}
        />
      </div>

      {/* Contrat + Fiches de paie + Badge */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Contrat & Bulletins */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8 self-start">
          
          {/* Contrat Actif */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl"
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-600">
                <Briefcase size={20} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#1D1D1F]">Contrat Actif</h2>
                <p className="text-xs text-gray-500">Votre situation contractuelle actuelle</p>
              </div>
            </div>

            {contrat ? (
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2.5 border-b border-black/5">
                  <span className="text-xs text-gray-500 font-medium">Type de contrat</span>
                  <span className="text-xs font-bold text-[#1D1D1F] bg-black/5 px-2.5 py-1 rounded-full">{contrat.typeContrat}</span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-black/5">
                  <span className="text-xs text-gray-500 font-medium">Salaire de base</span>
                  <span className="text-xs font-bold text-emerald-600">{formatCurrency(contrat.salaireBase)}</span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-black/5">
                  <span className="text-xs text-gray-500 font-medium">Indemnité transport</span>
                  <span className="text-xs font-semibold text-[#1D1D1F]">{formatCurrency(contrat.indemniteTransport)}</span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-black/5">
                  <span className="text-xs text-gray-500 font-medium">Indemnité logement</span>
                  <span className="text-xs font-semibold text-[#1D1D1F]">{formatCurrency(contrat.indemniteLogement)}</span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-black/5">
                  <span className="text-xs text-gray-500 font-medium">Date de début</span>
                  <span className="text-xs font-semibold text-[#1D1D1F]">
                    {new Date(contrat.dateDebut).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                {contrat.dateFin && (
                  <div className="flex justify-between items-center py-2.5">
                    <span className="text-xs text-gray-500 font-medium">Date de fin</span>
                    <span className="text-xs font-semibold text-red-600">
                      {new Date(contrat.dateFin).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                )}
                <div className="mt-4 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                  <p className="text-[11px] text-emerald-700 font-semibold text-center uppercase tracking-wider">
                    ✓ Contrat en cours · Statut : {contrat.statut}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 text-gray-400">
                <Briefcase size={32} className="mx-auto mb-3 opacity-40" />
                <p className="text-sm font-medium">Aucun contrat actif trouvé</p>
                <p className="text-xs mt-1">Contactez le service RH pour régulariser votre situation.</p>
              </div>
            )}
          </motion.div>

          {/* Dernières fiches de paie */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl"
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-600">
                <FileText size={20} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#1D1D1F]">Mes Derniers Bulletins</h2>
                <p className="text-xs text-gray-500">Historique récent de vos fiches de paie</p>
              </div>
            </div>

            {dernieresFiches.length > 0 ? (
              <div className="space-y-3">
                {dernieresFiches.map((fiche, i) => (
                  <motion.div
                    key={fiche.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * i }}
                    className="flex items-center justify-between p-4 bg-[#F5F5F7]/50 rounded-[14px] border border-black/5 hover:bg-[#F5F5F7] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-[#1D1D1F] text-white rounded-lg flex items-center justify-center text-xs font-bold">
                        {String(fiche.periodeMois).padStart(2, '0')}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#1D1D1F]">
                          {months[fiche.periodeMois - 1]} {fiche.periodeAnnee}
                        </p>
                        <p className="text-[11px] text-gray-400">Brut : {formatCurrency(fiche.salaireBrut)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-emerald-600">{formatCurrency(fiche.salaireNet)}</p>
                      <p className="text-[10px] text-gray-400">Net à payer</p>
                    </div>
                  </motion.div>
                ))}

                {fiches.length > 3 && (
                  <p className="text-xs text-center text-gray-400 pt-1">
                    + {fiches.length - 3} autres bulletins dans <strong>Gestion des Paies</strong>
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-10 text-gray-400">
                <FileText size={32} className="mx-auto mb-3 opacity-40" />
                <p className="text-sm font-medium">Aucun bulletin disponible</p>
                <p className="text-xs mt-1">Vos bulletins de paie seront générés par le service RH.</p>
              </div>
            )}
          </motion.div>

        </div>

        {/* Right Column: Badge Professionnel */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-1 bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl flex flex-col justify-between"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-500/10 rounded-xl text-blue-600">
                <QrCode size={20} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#1D1D1F]">Badge d'Accès</h2>
                <p className="text-xs text-gray-500">Votre carte d'identité professionnelle</p>
              </div>
            </div>

            {/* Badge Render */}
            <div className="mx-auto w-[240px] h-[360px] bg-gradient-to-br from-[#1D1D1F] to-[#3D3D3F] text-white rounded-[20px] p-5 shadow-2xl flex flex-col items-center justify-between text-center relative overflow-hidden border border-white/10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.05),transparent_70%)]" />
              
              {/* Company Logo/Name */}
              <div>
                <p className="font-bold text-sm tracking-widest">SANANA GROUP</p>
                <p className="text-[7px] text-white/40 uppercase tracking-widest mt-0.5">Sécurité & Accès</p>
              </div>

              {/* Avatar Monogram */}
              {employe?.photoUrl ? (
                <img src={`http://localhost:8080${employe.photoUrl}`} alt="Profile" className="w-16 h-16 rounded-full object-cover border-2 border-white/20" />
              ) : (
                <div className="w-16 h-16 rounded-full bg-white/10 border-2 border-white/20 flex items-center justify-center text-2xl font-bold">
                  {employe ? `${employe.prenom?.[0]}${employe.nom?.[0]}` : '?'}
                </div>
              )}

              {/* Employee text info */}
              <div>
                <p className="font-bold text-sm uppercase">{employe?.prenom} {employe?.nom}</p>
                <p className="text-[9px] text-white/60 mt-0.5">{employe?.poste}</p>
                <span className="text-[8px] bg-white/10 px-2 py-0.5 rounded-full inline-block mt-1 font-mono uppercase">
                  {employe?.departement}
                </span>
              </div>

              {/* QR Code integration */}
              <div className="space-y-1.5">
                <div className="w-20 h-20 bg-white p-1.5 rounded-lg shadow-inner flex items-center justify-center mx-auto">
                  <QRCodeSVG 
                    value={employe?.matricule || 'N/A'} 
                    size={68}
                  />
                </div>
                <p className="text-[9px] font-mono text-white/50">{employe?.matricule}</p>
              </div>
            </div>
          </div>

          <button
            onClick={handlePrintBadge}
            className="w-full mt-6 py-2.5 bg-[#1D1D1F] hover:bg-[#2D2D2F] text-white rounded-[12px] text-xs font-semibold shadow-md flex items-center justify-center gap-2 transition-all"
          >
            <Printer size={14} />
            <span>Imprimer le Badge</span>
          </button>
        </motion.div>

      </div>

      {/* Derniers congés */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white/60 backdrop-blur-xl border border-white/20 p-6 rounded-[24px] shadow-xl"
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-600">
            <Calendar size={20} />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#1D1D1F]">Mes Congés Récents</h2>
            <p className="text-xs text-gray-500">Dernières demandes soumises</p>
          </div>
        </div>

        {conges.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider border-b border-black/5">
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Dates</th>
                  <th className="pb-3">Durée</th>
                  <th className="pb-3">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 text-sm">
                {conges.slice(0, 5).map(conge => {
                  const days = Math.ceil(Math.abs(new Date(conge.dateFin) - new Date(conge.dateDebut)) / (1000 * 60 * 60 * 24)) + 1;
                  return (
                    <tr key={conge.id} className="hover:bg-[#F5F5F7]/50 transition-colors">
                      <td className="py-3">
                        <span className="text-xs font-semibold bg-black/5 px-2 py-1 rounded-md">{conge.typeConge}</span>
                      </td>
                      <td className="py-3 text-xs text-gray-600">
                        {new Date(conge.dateDebut).toLocaleDateString('fr-FR')} → {new Date(conge.dateFin).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="py-3 text-xs font-medium text-gray-700">{days} j</td>
                      <td className="py-3">
                        <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-semibold ${
                          conge.statut === 'APPROUVE' ? 'bg-emerald-50 text-emerald-700' :
                          conge.statut === 'REFUSE' ? 'bg-red-50 text-red-700' :
                          'bg-amber-50 text-amber-700'
                        }`}>
                          {conge.statut === 'APPROUVE' ? <CheckCircle2 size={10} /> :
                           conge.statut === 'REFUSE' ? <XCircle size={10} /> :
                           <Clock size={10} />}
                          {conge.statut === 'EN_ATTENTE' ? 'En attente' : conge.statut === 'APPROUVE' ? 'Approuvé' : 'Refusé'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            <Calendar size={28} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm">Aucune demande de congé soumise</p>
          </div>
        )}
      </motion.div>

      {/* PRINTABLE BADGE */}
      <div id="print-badge" className="hidden print:flex flex-col items-center justify-between text-center border border-white/10" style={{ background: 'linear-gradient(135deg, #1d1d1f 0%, #3d3d3f 100%)' }}>
        <div>
          <div style={{ fontSize: '18px', fontWeight: 'bold', letterSpacing: '2px', marginTop: '10px' }}>SANANA GROUP</div>
          <div style={{ fontSize: '8px', opacity: 0.5, textTransform: 'uppercase', letterSpacing: '1px' }}>Carte d'accès sécurisée</div>
        </div>
        
        <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', border: '2px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px', fontWeight: 'bold', margin: '15px 0' }}>
          {employe?.prenom?.[0]}{employe?.nom?.[0]}
        </div>

        <div>
          <div style={{ fontSize: '20px', fontWeight: '600', margin: '5px 0' }}>{employe?.prenom?.toUpperCase()} {employe?.nom?.toUpperCase()}</div>
          <div style={{ fontSize: '12px', opacity: 0.7, margin: 0 }}>{employe?.poste}</div>
          <span style={{ fontSize: '10px', opacity: 0.5, textTransform: 'uppercase', background: 'rgba(255,255,255,0.1)', padding: '4px 12px', borderRadius: '12px', marginTop: '5px', display: 'inline-block' }}>{employe?.departement}</span>
        </div>

        <div>
          <div style={{ background: 'white', padding: '10px', borderRadius: '16px', marginTop: '15px', display: 'inline-block' }}>
            <QRCodeSVG value={employe?.matricule || 'N/A'} size={110} />
          </div>
          <div style={{ fontFamily: 'monospace', fontSize: '11px', marginTop: '8px', opacity: 0.6 }}>{employe?.matricule}</div>
        </div>
      </div>

    </div>
  );
}