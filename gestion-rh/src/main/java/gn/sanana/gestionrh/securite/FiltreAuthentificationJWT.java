package gn.sanana.gestionrh.securite;

import java.io.IOException;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class FiltreAuthentificationJWT extends OncePerRequestFilter {

    private final UtilitaireJWT utilitaireJWT;
    private final DetailsUtilisateurService detailsUtilisateurService;

    public FiltreAuthentificationJWT(UtilitaireJWT utilitaireJWT, DetailsUtilisateurService detailsUtilisateurService) {
        this.utilitaireJWT = utilitaireJWT;
        this.detailsUtilisateurService = detailsUtilisateurService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        // 1. Récupérer l'en-tête "Authorization" de la requête HTTP
        final String enTeteAuthorization = request.getHeader("Authorization");

        String nomUtilisateur = null;
        String jwt = null;

        // 2. Le jeton doit commencer par le mot-clé standard "Bearer "
        if (enTeteAuthorization != null && enTeteAuthorization.startsWith("Bearer ")) {
            jwt = enTeteAuthorization.substring(7);
            try {
                nomUtilisateur = utilitaireJWT.extraireNomUtilisateur(jwt);
            } catch (Exception e) {
                logger.warn("Impossible d'extraire le username du token JWT : " + e.getMessage());
            }
        }

        // 3. Si on a un utilisateur et qu'il n'est pas encore authentifié dans le contexte actuel
        if (nomUtilisateur != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            
            // Pour l'instant, on valide directement le token par rapport à lui-même
            if (utilitaireJWT.validerToken(jwt, nomUtilisateur)) {
                UserDetails userDetails = detailsUtilisateurService.loadUserByUsername(nomUtilisateur);
                UsernamePasswordAuthenticationToken authentification = new UsernamePasswordAuthenticationToken(
                        userDetails, null, userDetails.getAuthorities());
                
                authentification.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                
                // On injecte l'utilisateur dans le contexte de sécurité de Spring
                SecurityContextHolder.getContext().setAuthentication(authentification);
            }
        }

        // 4. On passe la main au filtre suivant
        filterChain.doFilter(request, response);
    }
}