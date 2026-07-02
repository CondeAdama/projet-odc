package gn.sanana.gestionrh.dtos;

import java.time.LocalDate;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO de niveau Production pour valider les données entrantes d'un employé.
 * Capture les requêtes HTTP POST/PUT pour l'équipe de SANANA GROUP.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EmployeRequeteDTO {

    @NotBlank(message = "Le matricule unique est obligatoire.")
    private String matricule;

    @NotBlank(message = "Le nom de famille est obligatoire.")
    private String nom;

    @NotBlank(message = "Le prénom est obligatoire.")
    private String prenom;

    @NotBlank(message = "L'adresse email professionnelle est obligatoire.")
    @Email(message = "Le format de l'adresse email est invalide.")
    private String email;

    @NotBlank(message = "Le numéro de téléphone est obligatoire.")
    @Pattern(regexp = "^\\+?[0-9]{8,15}$", message = "Le numéro de téléphone doit être au format international valide.")
    private String telephone;

    @NotNull(message = "La date de naissance est obligatoire.")
    private LocalDate dateNaissance;

    @NotBlank(message = "Le département d'affectation est obligatoire.")
    private String departement;

    @NotBlank(message = "Le poste occupé est obligatoire.")
    private String poste;

    private String photoUrl;

    private String statut = "ACTIF";

}