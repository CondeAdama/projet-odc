package gn.sanana.gestionrh.controleurs;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import gn.sanana.gestionrh.modeles.FichePaie;
import gn.sanana.gestionrh.services.FichePaieService;

@RestController
@RequestMapping("/fiches-paie")
@CrossOrigin(origins = "*")
public class FichePaieControleur {

    private final FichePaieService fichePaieService;

    public FichePaieControleur(FichePaieService fichePaieService) {
        this.fichePaieService = fichePaieService;
    }

    /**
     * 💰 Lancer le calcul et générer la fiche de paie d'un employé.
     * POST http://localhost:8080/api/v1/fiches-paie/generer
     */
    @PostMapping("/generer")
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RH')")
    public ResponseEntity<FichePaie> genererBulletin(
            @RequestParam Long employeId,
            @RequestParam int mois,
            @RequestParam int annee) {
        FichePaie nouvelleFiche = fichePaieService.genererFichePaieMensuelle(employeId, mois, annee);
        return new ResponseEntity<>(nouvelleFiche, HttpStatus.CREATED);
    }

    /**
     * Consulter ses propres fiches de paie (ou celles d'un collaborateur pour les RH).
     * GET http://localhost:8080/api/v1/fiches-paie/employe/{employeId}
     */
    @GetMapping("/employe/{employeId}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RH') or #employeId == authentication.principal.employeId")
    public ResponseEntity<List<FichePaie>> obtenirBulletinsEmploye(@PathVariable Long employeId) {
        return ResponseEntity.ok(fichePaieService.obtenirHistoriqueEmploye(employeId));
    }

    /**
     * Obtenir les détails d'une fiche de paie par son ID (Utile pour l'affichage ou l'impression PDF).
     * GET http://localhost:8080/api/v1/fiches-paie/{id}
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RH')")
    public ResponseEntity<FichePaie> obtenirBulletinDetails(@PathVariable Long id) {
        return ResponseEntity.ok(fichePaieService.obtenirParId(id));
    }

    /**
     * 📋 Liste globale des fiches de paie (Pour le tableau de bord des RH).
     * GET http://localhost:8080/api/v1/fiches-paie
     */
    @GetMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RH')")
    public ResponseEntity<List<FichePaie>> obtenirToutesLesFiches() {
        return ResponseEntity.ok(fichePaieService.obtenirToutesLesFiches());
    }
}
