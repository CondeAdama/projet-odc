package gn.sanana.gestionrh.dtos;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ContratRequeteDTO {

    @NotNull(message = "L'ID de l'employé associé est obligatoire.")
    private Long employeId;

    @NotBlank(message = "Le type de contrat (CDI, CDD, STAGE) est obligatoire.")
    private String typeContrat;

    @NotNull(message = "Le salaire de base est obligatoire.")
    @PositiveOrZero(message = "Le salaire de base doit être supérieur ou égal à 0.")
    private BigDecimal salaireBase;

    @PositiveOrZero(message = "L'indemnité de transport doit être supérieure ou égal à 0.")
    private BigDecimal indemniteTransport;

    @PositiveOrZero(message = "L'indemnité de logement doit être supérieure ou égal à 0.")
    private BigDecimal indemniteLogement;

    @PositiveOrZero(message = "Les autres avantages doivent être supérieurs ou égaux à 0.")
    private BigDecimal autresAvantages;

    @NotNull(message = "La date de début de contrat est obligatoire.")
    private LocalDate dateDebut;

    private LocalDate dateFin; // Optionnel (pour les CDI)
}