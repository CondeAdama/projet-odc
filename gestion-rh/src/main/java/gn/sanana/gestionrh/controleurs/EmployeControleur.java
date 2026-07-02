package gn.sanana.gestionrh.controleurs;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import gn.sanana.gestionrh.dtos.EmployeReponseDTO;
import gn.sanana.gestionrh.dtos.EmployeRequeteDTO;
import gn.sanana.gestionrh.services.EmployeService;
import jakarta.validation.Valid;

/**
 * Contrôleur REST exposant les API de gestion du personnel de SANANA GROUP.
 * Toutes les routes sont préfixées par /api/v1/employes
 */
@RestController
@RequestMapping("/employes")
@CrossOrigin(origins = "*") // Permet l'interconnexion avec le Front-end React
public class EmployeControleur {

    private final EmployeService employeService;

    // Injection par constructeur
    public EmployeControleur(EmployeService employeService) {
        this.employeService = employeService;
    }

    /**
     * Enregistrer un nouvel employé.
     * Accessible uniquement aux administrateurs ou RH
     * POST http://localhost:8080/api/v1/employes
     */
    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RH')")
    public ResponseEntity<EmployeReponseDTO> creerEmploye(@Valid @RequestBody EmployeRequeteDTO requete) {
        EmployeReponseDTO nouvelEmploye = employeService.enregistrerEmploye(requete);
        return new ResponseEntity<>(nouvelEmploye, HttpStatus.CREATED);
    }

    /**
     * Récupérer la liste complète des collaborateurs.
     * Accessible à tout utilisateur authentifié
     * GET http://localhost:8080/api/v1/employes
     */
    @GetMapping
    public ResponseEntity<List<EmployeReponseDTO>> obtenirTousLesEmployes() {
        List<EmployeReponseDTO> employes = employeService.recupererTousLesEmployes();
        return ResponseEntity.ok(employes);
    }

    /**
     * Rechercher un employé par son ID technique.
     * GET http://localhost:8080/api/v1/employes/id/{id}
     */
    @GetMapping("/id/{id}")
    public ResponseEntity<EmployeReponseDTO> obtenirEmployeParId(@PathVariable Long id) {
        EmployeReponseDTO employe = employeService.recupererEmployeParId(id);
        return ResponseEntity.ok(employe);
    }

    /**
     * Rechercher un employé par son matricule unique (Scanner de QR Code).
     * GET http://localhost:8080/api/v1/employes/matricule/{matricule}
     */
    @GetMapping("/matricule/{matricule}")
    public ResponseEntity<EmployeReponseDTO> obtenirEmployeParMatricule(@PathVariable String matricule) {
        EmployeReponseDTO employe = employeService.recupererEmployeParMatricule(matricule);
        return ResponseEntity.ok(employe);
    }

    /**
     * 🔥 AJOUT : Modifier les informations d'un employé existant.
     * Accessible uniquement aux administrateurs ou RH
     * PUT http://localhost:8080/api/v1/employes/{id}
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_RH')")
    public ResponseEntity<EmployeReponseDTO> modifierEmploye(
            @PathVariable Long id, 
            @Valid @RequestBody EmployeRequeteDTO requete) {
        EmployeReponseDTO employeModifie = employeService.mettreAJourEmploye(id, requete);
        return ResponseEntity.ok(employeModifie);
    }

    /**
     * Supprimer un employé de la base de données.
     * Accessible uniquement aux administrateurs
     * DELETE http://localhost:8080/api/v1/employes/{id}
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Void> supprimerEmploye(@PathVariable Long id) {
        employeService.supprimerEmploye(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * 🔥 AJOUT : Uploader une photo de profil.
     * POST http://localhost:8080/api/v1/employes/upload-photo
     */
    @PostMapping("/upload-photo")
    public ResponseEntity<String> uploaderPhoto(@RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body("Fichier vide");
            }
            // Configuration du chemin vers sanana-front/public/uploads
            String uploadDir = java.nio.file.Paths.get("..", "sanana-front", "public", "uploads").toAbsolutePath().normalize().toString();
            java.io.File dir = new java.io.File(uploadDir);
            if (!dir.exists()) {
                dir.mkdirs();
            }

            // Générer un nom unique
            String originalFilename = file.getOriginalFilename();
            String extension = "";
            if (originalFilename != null && originalFilename.contains(".")) {
                extension = originalFilename.substring(originalFilename.lastIndexOf("."));
            }
            String fileName = java.util.UUID.randomUUID().toString() + extension;
            java.nio.file.Path filePath = java.nio.file.Paths.get(uploadDir, fileName);

            // Sauvegarder
            file.transferTo(filePath.toFile());

            // Retourner le chemin relatif
            return ResponseEntity.ok("/uploads/" + fileName);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Erreur lors de l'upload de l'image");
        }
    }
}
