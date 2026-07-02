package gn.sanana.gestionrh.exceptions;

import java.time.LocalDateTime;
import java.util.Map;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Modèle standardisé pour les réponses d'erreur de l'application.
 * Garantit des retours JSON propres et uniformes pour le Front-end.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ErreurReponse {

    // Horodatage précis de l'erreur
    private LocalDateTime horodatage;
    
    // Code de statut HTTP (ex: 400, 404, 403)
    private int statut;
    
    // Libellé de l'erreur de base (ex: "Bad Request", "Not Found")
    private String erreur;
    
    // Message explicite en français destiné à l'utilisateur
    private String message;
    
    // Chemin de l'URL qui a provoqué l'erreur (ex: /api/v1/employes)
    private String chemin;
    
    // Liste optionnelle des erreurs de validation de champs (clé: champ, valeur: message)
    private Map<String, String> validations;

    /**
     * Constructeur rapide pour les erreurs globales sans validation de champs spécifiques.
     */
    public ErreurReponse(int statut, String erreur, String message, String chemin) {
        this.horodatage = LocalDateTime.now();
        this.statut = statut;
        this.erreur = erreur;
        this.message = message;
        this.chemin = chemin;
    }
}