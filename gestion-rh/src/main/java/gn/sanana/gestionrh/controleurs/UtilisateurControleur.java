package gn.sanana.gestionrh.controleurs;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import gn.sanana.gestionrh.dtos.UtilisateurReponseDTO;
import gn.sanana.gestionrh.dtos.UtilisateurRequeteDTO;
import gn.sanana.gestionrh.services.UtilisateurService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/utilisateurs")
@CrossOrigin(origins = "*")
public class UtilisateurControleur {

    private final UtilisateurService utilisateurService;

    public UtilisateurControleur(UtilisateurService utilisateurService) {
        this.utilisateurService = utilisateurService;
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<UtilisateurReponseDTO> creerUtilisateur(@Valid @RequestBody UtilisateurRequeteDTO requete) {
        return new ResponseEntity<>(utilisateurService.creerUtilisateur(requete), HttpStatus.CREATED);
    }

    @GetMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<List<UtilisateurReponseDTO>> obtenirTousLesUtilisateurs() {
        return ResponseEntity.ok(utilisateurService.obtenirTousLesUtilisateurs());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<UtilisateurReponseDTO> modifierUtilisateur(
            @PathVariable Long id, 
            @Valid @RequestBody UtilisateurRequeteDTO requete) {
        return ResponseEntity.ok(utilisateurService.modifierUtilisateur(id, requete));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Void> supprimerUtilisateur(@PathVariable Long id) {
        utilisateurService.supprimerUtilisateur(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/statut")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<UtilisateurReponseDTO> changerStatut(
            @PathVariable Long id, 
            @RequestParam boolean actif) {
        return ResponseEntity.ok(utilisateurService.changerStatut(id, actif));
    }
}
