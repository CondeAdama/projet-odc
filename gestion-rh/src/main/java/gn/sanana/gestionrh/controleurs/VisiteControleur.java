package gn.sanana.gestionrh.controleurs;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import gn.sanana.gestionrh.modeles.CarteVisite;
import gn.sanana.gestionrh.modeles.Visite;
import gn.sanana.gestionrh.modeles.Visiteur;
import gn.sanana.gestionrh.services.VisiteService;

@RestController
@RequestMapping("/visites")
@CrossOrigin(origins = "*")
public class VisiteControleur {

    private final VisiteService visiteService;

    public VisiteControleur(VisiteService visiteService) {
        this.visiteService = visiteService;
    }

    @PostMapping("/visiteurs")
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RECEPTION')")
    public ResponseEntity<Visiteur> creerVisiteur(@RequestBody Visiteur visiteur) {
        return ResponseEntity.ok(visiteService.enregistrerVisiteur(visiteur));
    }

    @GetMapping("/visiteurs")
    public ResponseEntity<List<Visiteur>> listerVisiteurs() {
        return ResponseEntity.ok(visiteService.listerVisiteurs());
    }

    @PostMapping("/cartes")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<CarteVisite> ajouterCarte(@RequestBody CarteVisite carte) {
        return ResponseEntity.ok(visiteService.ajouterCarteVisite(carte));
    }

    @GetMapping("/cartes")
    public ResponseEntity<List<CarteVisite>> listerCartes() {
        return ResponseEntity.ok(visiteService.listerCartesVisite());
    }

    @PostMapping("/demarrer")
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RECEPTION')")
    public ResponseEntity<Visite> demarrerVisite(@RequestParam Long visiteurId, @RequestParam Long carteId, @RequestParam String motif) {
        return ResponseEntity.ok(visiteService.demarrerVisite(visiteurId, carteId, motif));
    }

    @PutMapping("/{visiteId}/cloturer")
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RECEPTION')")
    public ResponseEntity<Visite> cloturerVisite(@PathVariable Long visiteId) {
        return ResponseEntity.ok(visiteService.cloturerVisite(visiteId));
    }

    @GetMapping
    public ResponseEntity<List<Visite>> listerVisites() {
        return ResponseEntity.ok(visiteService.listerToutesLesVisites());
    }
}
