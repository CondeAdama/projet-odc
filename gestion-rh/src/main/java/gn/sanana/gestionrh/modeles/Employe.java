package gn.sanana.gestionrh.modeles;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Entité représentant un collaborateur au sein de SANANA GROUP.
 * Mappée directement sur la table 'employes' de la base de données.
 */
@Entity
@Table(name = "employes")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Employe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Le matricule est obligatoire.")
    @Column(unique = true, nullable = false, length = 50)
    private String matricule;

    @NotBlank(message = "Le nom de famille est obligatoire.")
    @Column(nullable = false, length = 100)
    private String nom;

    @NotBlank(message = "Le prénom est obligatoire.")
    @Column(nullable = false, length = 100)
    private String prenom;

    @NotBlank(message = "L'adresse email professionnelle est obligatoire.")
    @Email(message = "Le format de l'adresse email est invalide.")
    @Column(unique = true, nullable = false, length = 150)
    private String email;

    @NotBlank(message = "Le numéro de téléphone est obligatoire.")
    @Column(nullable = false, length = 30)
    private String telephone;

    @NotNull(message = "La date de naissance est obligatoire.")
    @Column(name = "date_naissance", nullable = false)
    private LocalDate dateNaissance;

    @NotBlank(message = "Le département d'affectation est obligatoire.")
    @Column(nullable = false, length = 100)
    private String departement;

    @NotBlank(message = "Le poste occupé est obligatoire.")
    @Column(nullable = false, length = 100)
    private String poste;

    @Column(name = "photo_url", length = 255)
    private String photoUrl;

    @NotBlank(message = "Le statut de l'employé est obligatoire.")
    @Column(nullable = false, length = 20)
    private String statut = "ACTIF"; // Par défaut à l'initialisation
}
