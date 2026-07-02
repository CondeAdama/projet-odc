package gn.sanana.gestionrh.exceptions;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.context.request.WebRequest;

/**
 * Intercepteur global des exceptions au niveau des contrôleurs.
 * Centralise la sécurité des retours d'erreurs en mode Production.
 */
@ControllerAdvice
public class GestionnaireExceptionsGlobal {

    /**
     * Intercepte les erreurs de validation des formulaires (@Valid côté Front/Back).
     * Compiles les champs incorrects et génère un dictionnaire propre en français.
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErreurReponse> gestionErreursValidation(MethodArgumentNotValidException exception, WebRequest requete) {
        Map<String, String> erreursChamps = new HashMap<>();
        
        // Extraction de chaque champ invalide et de son message d'erreur associé
        exception.getBindingResult().getAllErrors().forEach((erreur) -> {
            String nomChamp = ((FieldError) erreur).getField();
            String messageErreur = erreur.getDefaultMessage();
            erreursChamps.put(nomChamp, messageErreur);
        });

        ErreurReponse reponse = new ErreurReponse();
        reponse.setHorodatage(LocalDateTime.now());
        reponse.setStatut(HttpStatus.BAD_REQUEST.value());
        reponse.setErreur("Validation Échouée");
        reponse.setMessage("Les données du formulaire sont incorrectes ou incomplètes.");
        reponse.setChemin(requete.getDescription(false).replace("uri=", ""));
        reponse.setValidations(erreursChamps);

        return new ResponseEntity<>(reponse, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ErreurReponse> gestionErreursMetier(RuntimeException exception, WebRequest requete) {
        ErreurReponse reponse = new ErreurReponse(
                HttpStatus.BAD_REQUEST.value(),
                "Erreur de Traitement",
                exception.getMessage(),
                requete.getDescription(false).replace("uri=", "")
        );
        return new ResponseEntity<>(reponse, HttpStatus.BAD_REQUEST);
    }

    /**
     * Intercepteur ultime pour toutes les autres exceptions non gérées explicitement.
     * Évite la fuite d'informations système sensibles (sécurité de production).
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErreurReponse> gestionErreurGenerique(Exception exception, WebRequest requete) {
        ErreurReponse reponse = new ErreurReponse(
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                "Erreur Interne Serveur",
                "Une erreur imprévue est survenue sur le serveur. Veuillez contacter l'administrateur.",
                requete.getDescription(false).replace("uri=", "")
        );
        
        // Note pour le développement : Tu peux ajouter un logger ici pour voir la trace dans la console
        // exception.printStackTrace();

        return new ResponseEntity<>(reponse, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}