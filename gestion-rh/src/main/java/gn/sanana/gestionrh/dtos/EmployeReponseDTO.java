package gn.sanana.gestionrh.dtos;

import java.time.LocalDate;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO de sortie standardisé pour renvoyer les données des collaborateurs au Front-end.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EmployeReponseDTO {
    private Long id;
    private String matricule;
    private String nom;
    private String prenom;
    private String email;
    private String telephone;
    private LocalDate dateNaissance;
    private String departement;
    private String poste;
    private String photoUrl;
    private String statut;
}