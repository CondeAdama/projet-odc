package gn.sanana.gestionrh.dtos;

import java.util.Set;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UtilisateurRequeteDTO {
    @NotNull(message = "L'employé est obligatoire")
    private Long employeId;

    @NotBlank(message = "Le nom d'utilisateur est obligatoire")
    private String username;

    private String password;

    private boolean actif = true;

    @NotNull(message = "Les rôles sont obligatoires")
    private Set<String> roles;
}
