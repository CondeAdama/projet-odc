package gn.sanana.gestionrh.dtos;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ConnexionRequeteDTO {
    @NotBlank(message = "L'identifiant (email) est obligatoire.")
    private String username;

    @NotBlank(message = "Le mot de passe est obligatoire.")
    private String password;
}