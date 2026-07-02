package gn.sanana.gestionrh.dtos;

import lombok.Data;

@Data
public class ConfigurationEntrepriseDTO {
    private Long id;
    private String nomEntreprise;
    private String adresse;
    private String telephone;
    private String logoUrl;
    private String devise;
}