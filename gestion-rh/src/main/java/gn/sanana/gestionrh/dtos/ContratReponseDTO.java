package gn.sanana.gestionrh.dtos;

import java.math.BigDecimal;
import java.time.LocalDate;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ContratReponseDTO {
    private Long id;
    private EmployeReponseDTO employe;
    private String typeContrat;
    private BigDecimal salaireBase;
    private BigDecimal indemniteTransport;
    private BigDecimal indemniteLogement;
    private BigDecimal autresAvantages;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private String statut;
}