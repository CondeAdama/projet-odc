/**
 * ============================================================
 * SANANA GROUP — Script de test des endpoints de l'API
 * Exécution : importe ce fichier ponctuellement dans main.jsx
 * puis supprime l'import une fois les tests validés.
 * ============================================================
 */

import api from './services/api';

// ─────────────────────────────────────────────────────────────
// UTILITAIRE — Affiche un résultat formaté dans la console
// ─────────────────────────────────────────────────────────────
const log = (label, data, isError = false) => {
  const style = isError
    ? 'background:#fee2e2;color:#dc2626;padding:4px 8px;border-radius:4px;font-weight:bold'
    : 'background:#dcfce7;color:#16a34a;padding:4px 8px;border-radius:4px;font-weight:bold';
  console.log(`%c ${label} `, style, data);
};

// ─────────────────────────────────────────────────────────────
// TEST 1 — GET /fiches-paie (liste globale — ROLE_RH / ROLE_ADMIN)
// ─────────────────────────────────────────────────────────────
export const testerListeGlobale = async () => {
  console.group('🧪 TEST 1 — GET /fiches-paie (liste globale)');
  try {
    const response = await api.get('/fiches-paie');
    log('✅ SUCCÈS — Statut', response.status);
    log('📊 Nombre de fiches reçues', response.data.length);
    console.table(
      response.data.map(f => ({
        '#ID': f.id,
        'Employé': `${f.employe?.prenom || '?'} ${f.employe?.nom || '?'}`,
        'Matricule': f.employe?.matricule || 'N/A',
        'Période': `${String(f.periodeMois).padStart(2, '0')}/${f.periodeAnnee}`,
        'Brut (GNF)': f.salaireBrut?.toLocaleString('fr-FR'),
        'CNSS (GNF)': f.cotisationCnss?.toLocaleString('fr-FR'),
        'RTS (GNF)': f.impotRts?.toLocaleString('fr-FR'),
        'Net (GNF)': f.salaireNet?.toLocaleString('fr-FR'),
        'Token QR': f.qrCodeToken,
      }))
    );
  } catch (err) {
    log('❌ ERREUR', err.response?.status, true);
    console.error('Détails :', err.response?.data || err.message);
  }
  console.groupEnd();
};

// ─────────────────────────────────────────────────────────────
// TEST 2 — GET /fiches-paie/employe/{id} (historique personnel)
// ─────────────────────────────────────────────────────────────
export const testerHistoriqueEmploye = async (employeId) => {
  console.group(`🧪 TEST 2 — GET /fiches-paie/employe/${employeId}`);
  try {
    const response = await api.get(`/fiches-paie/employe/${employeId}`);
    log('✅ SUCCÈS — Statut', response.status);
    log('📄 Fiches personnelles', response.data.length);
    console.table(
      response.data.map(f => ({
        '#ID': f.id,
        'Période': `${String(f.periodeMois).padStart(2, '0')}/${f.periodeAnnee}`,
        'Brut (GNF)': f.salaireBrut?.toLocaleString('fr-FR'),
        'Net (GNF)': f.salaireNet?.toLocaleString('fr-FR'),
        'Date génération': f.dateGeneration,
        'Token QR': f.qrCodeToken,
      }))
    );
  } catch (err) {
    log('❌ ERREUR', err.response?.status, true);
    console.error('Détails :', err.response?.data || err.message);
  }
  console.groupEnd();
};

// ─────────────────────────────────────────────────────────────
// TEST 3 — POST /fiches-paie/generer (générer un bulletin)
// ─────────────────────────────────────────────────────────────
export const testerGeneration = async (employeId, mois = 6, annee = 2026) => {
  console.group(`🧪 TEST 3 — POST /fiches-paie/generer (employé #${employeId} — ${mois}/${annee})`);
  try {
    const response = await api.post('/fiches-paie/generer', null, {
      params: { employeId, mois, annee }
    });
    log('✅ SUCCÈS — Bulletin généré (HTTP 201)', response.status);
    const f = response.data;
    console.log({
      id: f.id,
      employe: `${f.employe?.prenom} ${f.employe?.nom}`,
      période: `${f.periodeMois}/${f.periodeAnnee}`,
      salaireBrut: f.salaireBrut,
      cotisationCnss: f.cotisationCnss,
      impotRts: f.impotRts,
      salaireNet: f.salaireNet,
      qrCodeToken: f.qrCodeToken,
    });
  } catch (err) {
    log('❌ ERREUR', err.response?.status, true);
    console.error('Détails :', err.response?.data || err.message);
  }
  console.groupEnd();
};

// ─────────────────────────────────────────────────────────────
// TEST 4 — Séquence complète de validation (chain test)
// ─────────────────────────────────────────────────────────────
export const testerTout = async () => {
  console.group('🚀 SUITE COMPLÈTE — Validation API Gestion des Paies');

  const user = JSON.parse(localStorage.getItem('user'));
  const employeId = user?.employeId;

  if (!user?.token) {
    log('⛔ Aucun token JWT trouvé', 'Connectez-vous d\'abord sur /login', true);
    console.groupEnd();
    return;
  }

  log('🔑 Token JWT chargé', user.username);
  log('👤 Rôle détecté', user.role);
  log('🪪 Employé ID', employeId);

  // Test 1 : liste globale (RH/Admin uniquement)
  if (user.role === 'ROLE_ADMIN' || user.role === 'ROLE_RH') {
    await testerListeGlobale();
  } else {
    console.warn('⚠️ TEST 1 ignoré — Non autorisé (ROLE_EMPLOYE)');
  }

  // Test 2 : historique personnel
  if (employeId) {
    await testerHistoriqueEmploye(employeId);
  } else {
    console.warn('⚠️ TEST 2 ignoré — employeId absent dans le localStorage');
  }

  console.groupEnd();
};
