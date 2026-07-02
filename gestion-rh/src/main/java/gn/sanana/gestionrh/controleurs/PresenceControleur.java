package gn.sanana.gestionrh.controleurs;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import gn.sanana.gestionrh.modeles.Employe;
import gn.sanana.gestionrh.modeles.Local;
import gn.sanana.gestionrh.modeles.Presence;
import gn.sanana.gestionrh.repositories.EmployeRepository;
import gn.sanana.gestionrh.repositories.LocalRepository;
import gn.sanana.gestionrh.repositories.PresenceRepository;

@RestController
@RequestMapping("/presences")
@CrossOrigin(origins = "*")
public class PresenceControleur {

    private final PresenceRepository presenceRepository;
    private final EmployeRepository employeRepository;
    private final LocalRepository localRepository;

    public PresenceControleur(PresenceRepository presenceRepository, 
                              EmployeRepository employeRepository, 
                              LocalRepository localRepository) {
        this.presenceRepository = presenceRepository;
        this.employeRepository = employeRepository;
        this.localRepository = localRepository;
    }

    /**
     * 📲 ROUTE CLÉ : Scanner un badge QR code
     * POST http://localhost:8080/api/v1/presences/scanner
     * Accessible par la réception ou l'application de scan
     */
    @PostMapping("/scanner")
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RECEPTION')")
    public ResponseEntity<?> enregistrerScan(
            @RequestParam String matricule, 
            @RequestParam Long localId) {
        
        // 1. Vérifier l'employé
        Employe employe = employeRepository.findByMatricule(matricule)
                .orElseThrow(() -> new RuntimeException("Badge ou matricule inconnu."));

        // 2. Vérifier le local (Conakry / Kankan)
        Local local = localRepository.findById(localId)
                .orElseThrow(() -> new RuntimeException("Localisation invalide."));

        LocalDate aujourdHui = LocalDate.now();
        LocalTime heureActuelle = LocalTime.now();

        // 3. Chercher si une présence existe déjà pour aujourd'hui
        return presenceRepository.findByEmployeIdAndDateJour(employe.getId(), aujourdHui)
                .map(presenceExistante -> {
                    // Si l'heure de sortie est déjà mise, on ne fait rien
                    if (presenceExistante.getHeureSortie() != null) {
                        return ResponseEntity.badRequest().body("Employé a déjà signalé sa sortie aujourd'hui.");
                    }
                    // Sinon, c'est le scan de fin de journée : on note la sortie
                    presenceExistante.setHeureSortie(heureActuelle);
                    presenceRepository.save(presenceExistante);
                    return ResponseEntity.ok("Départ enregistré avec succès à " + heureActuelle);
                })
                .orElseGet(() -> {
                    // Premier scan de la journée : Enregistrement de l'arrivée
                    Presence nouvellePresence = new Presence();
                    nouvellePresence.setEmploye(employe);
                    nouvellePresence.setLocal(local);
                    nouvellePresence.setDateJour(aujourdHui);
                    nouvellePresence.setHeureEntree(heureActuelle);
                    
                    // Règle métier simple : Retard après 08:30
                    if (heureActuelle.isAfter(LocalTime.of(8, 30))) {
                        nouvellePresence.setStatut("RETARD");
                    } else {
                        nouvellePresence.setStatut("EN_REGLE");
                    }

                    presenceRepository.save(nouvellePresence);
                    return ResponseEntity.ok("Arrivée enregistrée (" + nouvellePresence.getStatut() + ") à " + heureActuelle);
                });
    }

    /**
     * Obtenir toutes les présences du jour (Pour ton dashboard en temps réel)
     * GET http://localhost:8080/api/v1/presences/aujourdhui
     */
    @GetMapping("/aujourdhui")
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RH')")
    public ResponseEntity<List<Presence>> obtenirPresencesDuJour() {
        return ResponseEntity.ok(presenceRepository.findByDateJour(LocalDate.now()));
    }
}
