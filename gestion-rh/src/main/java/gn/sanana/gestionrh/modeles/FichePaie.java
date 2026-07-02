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
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "fiches_paie")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class FichePaie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "employe_id", nullable = false)
    @NotNull(message = "L'employé concerné est obligatoire.")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Employe employe;

    @NotNull
    @Column(name = "periode_mois", nullable = false)
    private int periodeMois; // Ex: 6 pour Juin

    @NotNull
    @Column(name = "periode_annee", nullable = false)
    private int periodeAnnee; // Ex: 2026

    @Column(name = "salaire_brut", nullable = false, precision = 12, scale = 2)
    private BigDecimal salaireBrut;

    @Column(name = "cotisation_cnss", nullable = false, precision = 12, scale = 2)
    private BigDecimal cotisationCnss; // 5% part salariale

    @Column(name = "impot_rts", nullable = false, precision = 12, scale = 2)
    private BigDecimal impotRts; // Impôt sur le salaire

    @Column(name = "salaire_net", nullable = false, precision = 12, scale = 2)
    private BigDecimal salaireNet;

    @Column(name = "qr_code_token", unique = true, length = 255)
    private String qrCodeToken; // Token unique de vérification du PDF

    @Column(name = "date_generation")
    private LocalDate dateGeneration = LocalDate.now();
}
