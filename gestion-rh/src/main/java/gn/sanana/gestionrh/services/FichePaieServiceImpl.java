package gn.sanana.gestionrh.services;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gn.sanana.gestionrh.modeles.Contrat;
import gn.sanana.gestionrh.modeles.Employe;
import gn.sanana.gestionrh.modeles.FichePaie;
import gn.sanana.gestionrh.repositories.ContratRepository;
import gn.sanana.gestionrh.repositories.EmployeRepository;
import gn.sanana.gestionrh.repositories.FichePaieRepository;

@Service
public class FichePaieServiceImpl implements FichePaieService {

    private final FichePaieRepository fichePaieRepository;
    private final EmployeRepository employeRepository;
    private final ContratRepository contratRepository;

    // Le constructeur injecte proprement les 3 composants nécessaires
    public FichePaieServiceImpl(FichePaieRepository fichePaieRepository, 
                                EmployeRepository employeRepository,
                                ContratRepository contratRepository) {
        this.fichePaieRepository = fichePaieRepository;
        this.employeRepository = employeRepository;
        this.contratRepository = contratRepository;
    }

    @Override
    @Transactional
    public FichePaie genererFichePaieMensuelle(Long employeId, int mois, int annee) {
        
        // 1. Vérifier si la fiche de paie existe déjà pour cette période
        fichePaieRepository.findByEmployeIdAndPeriodeMoisAndPeriodeAnnee(employeId, mois, annee)
                .ifPresent(f -> { 
                    throw new RuntimeException("Une fiche de paie a déjà été générée pour ce mois."); 
                });

        // Utilisation de la période formatée
        String periodeFormatee = String.format("%d-%02d", annee, mois);

        // 2. Récupérer l'employé
        Employe employe = employeRepository.findById(employeId)
                .orElseThrow(() -> new RuntimeException("Employé introuvable."));

        // 3. Récupérer le contrat ACTIF en utilisant EXACTEMENT la méthode de ton Repository
        Contrat contratActif = contratRepository.findByEmployeIdAndStatut(employeId, "ACTIF")
                .orElseThrow(() -> new RuntimeException("Impossible de générer la paie : Aucun contrat actif trouvé pour cet employé."));

        // Extraction des gains contractuels (Sécurisation des valeurs nulles)
        BigDecimal salaireBase = contratActif.getSalaireBase();
        BigDecimal transport = contratActif.getIndemniteTransport() != null ? contratActif.getIndemniteTransport() : BigDecimal.ZERO;
        BigDecimal logement = contratActif.getIndemniteLogement() != null ? contratActif.getIndemniteLogement() : BigDecimal.ZERO;
        BigDecimal autresAvantages = contratActif.getAutresAvantages() != null ? contratActif.getAutresAvantages() : BigDecimal.ZERO;

        // Salaire Brut Global
        BigDecimal salaireBrut = salaireBase.add(transport).add(logement).add(autresAvantages);

        // 🧾 CALCULS RÉGLEMENTAIRES GUINÉENS
        // CNSS Part Salariale = 5% du Brut
        BigDecimal cnssTaux = new BigDecimal("0.05");
        BigDecimal cotisationCnss = salaireBrut.multiply(cnssTaux).setScale(2, RoundingMode.HALF_UP);

        // RTS (Retenue Unique sur Traitements et Salaires) - Base forfaitaire de 10%
        BigDecimal rtsTaux = new BigDecimal("0.10");
        BigDecimal impotRts = salaireBrut.multiply(rtsTaux).setScale(2, RoundingMode.HALF_UP);

        // Salaire NET = Brut - Déductions
        BigDecimal salaireNet = salaireBrut.subtract(cotisationCnss).subtract(impotRts);

        // 4. Création de l'enregistrement de paie
        FichePaie fiche = new FichePaie();
        fiche.setEmploye(employe);
        fiche.setPeriodeMois(mois);
        fiche.setPeriodeAnnee(annee);
        fiche.setSalaireBrut(salaireBrut);
        fiche.setCotisationCnss(cotisationCnss);
        fiche.setImpotRts(impotRts);
        fiche.setSalaireNet(salaireNet);
        
        // Code anti-fraude unique pour le QR Code
        fiche.setQrCodeToken("SANANA-PAY-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());

        return fichePaieRepository.save(fiche);
    }

    @Override
    public List<FichePaie> obtenirHistoriqueEmploye(Long employeId) {
        return fichePaieRepository.findByEmployeId(employeId);
    }

    @Override
    public FichePaie obtenirParId(Long id) {
        return fichePaieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Fiche de paie introuvable."));
    }

    @Override
    public List<FichePaie> obtenirToutesLesFiches() {
        return fichePaieRepository.findAll();
    }
}