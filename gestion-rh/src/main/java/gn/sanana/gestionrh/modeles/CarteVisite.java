package gn.sanana.gestionrh.modeles;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "cartes_visite")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CarteVisite {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Le numéro de carte est obligatoire.")
    @Column(unique = true, nullable = false, length = 50)
    private String numeroCarte;

    @Column(nullable = false, length = 20)
    private String statut = "DISPONIBLE"; // DISPONIBLE, ASSIGNEE
}
