package gn.sanana.gestionrh.modeles;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "visiteurs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Visiteur {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Le nom est obligatoire.")
    @Column(nullable = false, length = 100)
    private String nom;

    @NotBlank(message = "Le prénom est obligatoire.")
    @Column(nullable = false, length = 100)
    private String prenom;

    @NotBlank(message = "Le contact (téléphone ou CNI) est obligatoire.")
    @Column(nullable = false, length = 50)
    private String contact;

    @Column(length = 150)
    private String entreprise;
}
