package gn.sanana.gestionrh.securite;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

import javax.crypto.SecretKey;

import org.springframework.stereotype.Component;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Component
public class UtilitaireJWT {

    // 🔥 Clé de 64 caractères hexadécimaux garantissant exactement 256 bits de sécurité
    private final String CLE_SECRETE = "841b9d4c7a523f6e1a8b9c2d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f";
    
    // Le jeton sera valide pendant 24 heures (en millisecondes)
    private final long DUREE_VALIDITE = 1000 * 60 * 60 * 24;

    private SecretKey obtenirCleSignature() {
        return Keys.hmacShaKeyFor(CLE_SECRETE.getBytes(StandardCharsets.UTF_8));
    }

    /**
     * Générer un jeton JWT pour un utilisateur spécifique.
     */
    public String genererToken(String nomUtilisateur) {
        Map<String, Object> claims = new HashMap<>();
        return Jwts.builder()
                .claims(claims)
                .subject(nomUtilisateur)
                .issuedAt(new Date(System.currentTimeMillis()))
                .expiration(new Date(System.currentTimeMillis() + DUREE_VALIDITE))
                .signWith(obtenirCleSignature())
                .compact();
    }

    /**
     * Extraire le nom de l'utilisateur (Subject) contenu dans le token.
     */
    public String extraireNomUtilisateur(String token) {
        return extraireClaim(token, Claims::getSubject);
    }

    /**
     * Vérifier si le token appartient au bon utilisateur et s'il n'est pas expiré.
     */
    public boolean validerToken(String token, String nomUtilisateur) {
        final String username = extraireNomUtilisateur(token);
        return (username.equals(nomUtilisateur) && !estTokenExpire(token));
    }

    private boolean estTokenExpire(String token) {
        return extraireClaim(token, Claims::getExpiration).before(new Date());
    }

    public <T> T extraireClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = Jwts.parser()
                .verifyWith(obtenirCleSignature())
                .build()
                .parseSignedClaims(token)
                .getPayload();
        return claimsResolver.apply(claims);
    }
}