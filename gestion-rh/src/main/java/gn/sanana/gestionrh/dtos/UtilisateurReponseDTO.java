package gn.sanana.gestionrh.dtos;

import java.util.Set;
import lombok.Data;

@Data
public class UtilisateurReponseDTO {
    private Long id;
    private String username;
    private boolean actif;
    private Long employeId;
    private String employeNom;
    private String employePrenom;
    private Set<String> roles;
}
