package gn.sanana.gestionrh.controleurs;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import gn.sanana.gestionrh.dtos.ConnexionRequeteDTO;
import gn.sanana.gestionrh.securite.UtilitaireJWT;
import gn.sanana.gestionrh.securite.UtilisateurPrincipal;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/authentification")
@CrossOrigin(origins = "*")
public class AuthentificationControleur {

    private final AuthenticationManager authenticationManager;
    private final UtilitaireJWT utilitaireJWT;

    public AuthentificationControleur(AuthenticationManager authenticationManager, UtilitaireJWT utilitaireJWT) {
        this.authenticationManager = authenticationManager;
        this.utilitaireJWT = utilitaireJWT;
    }

    /**
     * POST http://localhost:8080/authentification/login
     */
    @PostMapping("/login")
    public ResponseEntity<?> connecterUtilisateur(@Valid @RequestBody ConnexionRequeteDTO requete) {
        try {
            // 1. Authentification
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(requete.getUsername(), requete.getPassword())
            );

            // 2. Stockage dans le contexte
            SecurityContextHolder.getContext().setAuthentication(authentication);

            // 3. Génération du JWT
            String jwt = utilitaireJWT.genererToken(requete.getUsername());

            // 4. Extraction du rôle avec priorité : ROLE_ADMIN > ROLE_RH > ROLE_RECEPTION > ROLE_EMPLOYE
            List<String> roles = authentication.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .toList();
            
            String role = "ROLE_EMPLOYE";
            if (roles.contains("ROLE_ADMIN")) {
                role = "ROLE_ADMIN";
            } else if (roles.contains("ROLE_RH")) {
                role = "ROLE_RH";
            } else if (roles.contains("ROLE_RECEPTION")) {
                role = "ROLE_RECEPTION";
            } else if (!roles.isEmpty()) {
                role = roles.get(0);
            }

            // 4b. Récupération de l'employeId associé
            Long employeId = null;
            Object principal = authentication.getPrincipal();
            if (principal instanceof UtilisateurPrincipal) {
                employeId = ((UtilisateurPrincipal) principal).getEmployeId();
            }

            // 5. Réponse sécurisée
            Map<String, Object> reponse = new HashMap<>();
            reponse.put("token", jwt);
            reponse.put("type", "Bearer");
            reponse.put("username", requete.getUsername());
            reponse.put("role", role); // Rôle complet (ex: ROLE_ADMIN)
            reponse.put("employeId", employeId); // Identifiant de l'employé associé

            return ResponseEntity.ok(reponse);

        } catch (BadCredentialsException e) {
            Map<String, String> erreur = new HashMap<>();
            erreur.put("erreur", "Identifiants invalides");
            erreur.put("message", "Email ou mot de passe incorrect.");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(erreur);
            
        } catch (Exception e) {
            Map<String, String> erreur = new HashMap<>();
            erreur.put("erreur", "Erreur d'authentification");
            erreur.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(erreur);
        }
    }
}
