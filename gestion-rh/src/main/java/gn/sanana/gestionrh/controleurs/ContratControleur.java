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
import org.springframework.web.bind.annotation.RestController;

import gn.sanana.gestionrh.dtos.ContratReponseDTO;
import gn.sanana.gestionrh.dtos.ContratRequeteDTO;
import gn.sanana.gestionrh.services.ContratService;
import jakarta.validation.Valid;

/**
 * Contrôleur REST pour la gestion des contrats de travail de SANANA GROUP.
 * Toutes les routes sont sécurisées et nécessitent des privilèges RH ou ADMIN.
 */
@RestController
@RequestMapping("/contrats")
@CrossOrigin(origins = "*")
public class ContratControleur {

    private final ContratService contratService;

    public ContratControleur(ContratService contratService) {
        this.contratService = contratService;
    }

    /**
     * Enregistrer un nouveau contrat (CDI, CDD, STAGE) pour un collaborateur.
     * Accessible uniquement aux administrateurs ou RH
     * POST http://localhost:8080/api/v1/contrats
     */
    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RH')")
    public ResponseEntity<ContratReponseDTO> creerContrat(@Valid @RequestBody ContratRequeteDTO requete) {
        ContratReponseDTO nouveauContrat = contratService.creerContrat(requete);
        return new ResponseEntity<>(nouveauContrat, HttpStatus.CREATED);
    }

    /**
     * Modifier un contrat existant.
     * POST http://localhost:8080/api/v1/contrats/{id}
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RH')")
    public ResponseEntity<ContratReponseDTO> modifierContrat(@PathVariable Long id, @Valid @RequestBody ContratRequeteDTO requete) {
        ContratReponseDTO contratModifie = contratService.modifierContrat(id, requete);
        return ResponseEntity.ok(contratModifie);
    }

    /**
     * Récupérer l'historique complet de tous les contrats de l'entreprise.
     * Accessible uniquement aux administrateurs ou RH
     * GET http://localhost:8080/api/v1/contrats
     */
    @GetMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RH')")
    public ResponseEntity<List<ContratReponseDTO>> obtenirTousLesContrats() {
        return ResponseEntity.ok(contratService.recupererTousLesContrats());
    }

    /**
     * Obtenir le contrat actuellement actif d'un employé spécifique.
     * Accessible aux administrateurs, RH, ou à l'employé lui-même s'il consulte son propre profil
     * GET http://localhost:8080/api/v1/contrats/employe/{employeId}/actif
     */
    @GetMapping("/employe/{employeId}/actif")
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RH') or #employeId == authentication.principal.employeId")
    public ResponseEntity<ContratReponseDTO> obtenirContratActif(@PathVariable Long employeId) {
        return ResponseEntity.ok(contratService.recupererContratActifEmploye(employeId));
    }

    /**
     * Résilier ou rompre un contrat avant son terme (Statut passe à RESILIE ou EXPIRE).
     * Accessible uniquement aux administrateurs ou RH
     * PUT http://localhost:8080/api/v1/contrats/{id}/resilier
     */
    @PutMapping("/{id}/resilier")
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RH')")
    public ResponseEntity<Void> resilierContrat(@PathVariable Long id) {
        contratService.resilierContrat(id);
        return ResponseEntity.noContent().build();
    }
}
