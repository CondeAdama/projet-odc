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

/**
 * Entité gérant les métadonnées et configurations globales de l'entreprise.
 */
@Entity
@Table(name = "configuration_entreprise")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ConfigurationEntreprise {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Le nom de l'entreprise est obligatoire.")
    @Column(name = "nom_entreprise", nullable = false, length = 150)
    private String nomEntreprise;

    @NotBlank(message = "L'adresse du siège social est obligatoire.")
    @Column(nullable = false)
    private String adresse;

    @NotBlank(message = "Le numéro de téléphone général est obligatoire.")
    @Column(length = 30)
    private String telephone;

    @Column(name = "logo_url")
    private String logoUrl;

    @NotBlank(message = "La devise par défaut est obligatoire (Ex: GNF).")
    @Column(length = 10, nullable = false)
    private String devise = "GNF";
}
