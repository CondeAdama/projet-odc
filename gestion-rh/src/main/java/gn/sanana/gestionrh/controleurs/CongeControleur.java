package gn.sanana.gestionrh.controleurs;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import gn.sanana.gestionrh.modeles.Conge;
import gn.sanana.gestionrh.services.CongeService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/conges")
@CrossOrigin(origins = "*")
public class CongeControleur {

    private final CongeService congeService;

    public CongeControleur(CongeService congeService) {
        this.congeService = congeService;
    }

    /**
     * Soumettre une nouvelle demande de congé.
     * POST http://localhost:8080/api/v1/conges/employe/{employeId}
     */
    @PostMapping("/employe/{employeId}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RH') or #employeId == authentication.principal.employeId")
    public ResponseEntity<Conge> soumettreDemande(
            @PathVariable Long employeId, 
            @Valid @RequestBody Conge conge) {
        Conge nouvelleDemande = congeService.DemanderConge(employeId, conge);
        return new ResponseEntity<>(nouvelleDemande, HttpStatus.CREATED);
    }

    /**
     * Voir l'historique des demandes d'un employé.
     * GET http://localhost:8080/api/v1/conges/employe/{employeId}
     */
    @GetMapping("/employe/{employeId}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RH') or #employeId == authentication.principal.employeId")
    public ResponseEntity<List<Conge>> obtenirCongesEmploye(@PathVariable Long employeId) {
        return ResponseEntity.ok(congeService.recupererCongesEmploye(employeId));
    }

    /**
     * Liste globale des congés (Pour le tableau de bord des RH).
     * GET http://localhost:8080/api/v1/conges
     */
    @GetMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RH')")
    public ResponseEntity<List<Conge>> obtenirTousLesConges() {
        return ResponseEntity.ok(congeService.recupererTousLesConges());
    }

    /**
     * 🔥 Traiter (Approuver ou Refuser) une demande de congé.
     * PUT http://localhost:8080/api/v1/conges/{id}/traiter
     */
    @PutMapping("/{id}/traiter")
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RH')")
    public ResponseEntity<Conge> deciderConge(
            @PathVariable Long id,
            @RequestParam String statut,
            @RequestParam(required = false) String commentaire) {
        Conge congeTraite = congeService.traiterDemandeConge(id, statut, commentaire);
        return ResponseEntity.ok(congeTraite);
    }
}
