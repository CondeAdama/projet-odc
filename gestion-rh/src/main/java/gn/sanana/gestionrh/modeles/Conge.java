package gn.sanana.gestionrh.modeles;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "conges")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Conge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "employe_id", nullable = false)
    @NotNull(message = "L'employé associé est obligatoire.")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Employe employe;

    @NotBlank(message = "Le type de congé (ANNUEL, MALADIE, MATERNITE, SANS_SOLDE) est obligatoire.")
    @Column(name = "type_conge", nullable = false, length = 50)
    private String typeConge;

    @NotNull(message = "La date de début est obligatoire.")
    @Column(name = "date_debut", nullable = false)
    private LocalDate dateDebut;

    @NotNull(message = "La date de fin est obligatoire.")
    @Column(name = "date_fin", nullable = false)
    private LocalDate dateFin;

    @Column(length = 255)
    private String motif;

    @NotNull
    @Column(nullable = false, length = 20)
    private String statut = "EN_ATTENTE"; // EN_ATTENTE, APPROUVE, REFUSE

    @Column(name = "commentaire_rh", length = 255)
    private String commentaireRh;
}
