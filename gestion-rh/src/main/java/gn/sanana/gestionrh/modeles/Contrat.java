package gn.sanana.gestionrh.modeles;

import java.math.BigDecimal;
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

/**
 * Entité représentant les données contractuelles et financières d'un collaborateur.
 * Mappée sur la table 'contrats' de la base de données.
 */
@Entity
@Table(name = "contrats")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Contrat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Liaison Senior : Plusieurs contrats historiques peuvent appartenir à un seul employé
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "employe_id", nullable = false)
    @NotNull(message = "L'employé associé au contrat est obligatoire.")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Employe employe;

    @NotBlank(message = "Le type de contrat (CDI, CDD, STAGE) est obligatoire.")
    @Column(name = "type_contrat", nullable = false, length = 50)
    private String typeContrat;

    @NotNull(message = "Le salaire de base est obligatoire.")
    @Column(name = "salaire_base", nullable = false, precision = 12, scale = 2)
    private BigDecimal salaireBase;

    @Column(name = "indemnite_transport", precision = 12, scale = 2)
    private BigDecimal indemniteTransport = BigDecimal.ZERO;

    @Column(name = "indemnite_logement", precision = 12, scale = 2)
    private BigDecimal indemniteLogement = BigDecimal.ZERO;

    @Column(name = "autres_avantages", precision = 12, scale = 2)
    private BigDecimal autresAvantages = BigDecimal.ZERO;

    @NotNull(message = "La date de début de contrat est obligatoire.")
    @Column(name = "date_debut", nullable = false)
    private LocalDate dateDebut;

    @Column(name = "date_fin")
    private LocalDate dateFin; // Peut être NULL si le contrat est un CDI

    @NotBlank(message = "Le statut du contrat est obligatoire.")
    @Column(nullable = false, length = 20)
    private String statut = "ACTIF";
}
