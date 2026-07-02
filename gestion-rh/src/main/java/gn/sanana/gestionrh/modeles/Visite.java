package gn.sanana.gestionrh.modeles;

import java.time.LocalDateTime;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "visites")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Visite {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "visiteur_id", nullable = false)
    private Visiteur visiteur;

    @ManyToOne
    @JoinColumn(name = "carte_visite_id", nullable = false)
    private CarteVisite carteVisite;

    @NotBlank(message = "Le motif est obligatoire.")
    @Column(nullable = false, length = 255)
    private String motif;

    @Column(nullable = false)
    private LocalDateTime dateHeureEntree = LocalDateTime.now();

    private LocalDateTime dateHeureSortie;

    @Column(nullable = false, length = 20)
    private String statut = "EN_COURS"; // EN_COURS, TERMINEE
}
