package gn.sanana.gestionrh.modeles;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "locaux")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Local {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Le nom du local est obligatoire.")
    @Column(name = "nom_local", unique = true, nullable = false, length = 100)
    private String nomLocal;

    @NotBlank(message = "L'adresse du local est obligatoire.")
    @Column(name = "adresse_local", nullable = false, length = 255)
    private String adresseLocal;

    @NotBlank(message = "La ville est obligatoire.")
    @Column(nullable = false, length = 100)
    private String ville = "Conakry";

    @NotBlank(message = "Le statut du local est obligatoire.")
    @Column(nullable = false, length = 20)
    private String statut = "ACTIF"; // ACTIF, INACTIF
}
