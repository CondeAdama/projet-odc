package gn.sanana.gestionrh.services;

import gn.sanana.gestionrh.dtos.ConfigurationEntrepriseDTO;

public interface ConfigurationEntrepriseService {
    ConfigurationEntrepriseDTO obtenirConfiguration();
    ConfigurationEntrepriseDTO mettreAJourConfiguration(ConfigurationEntrepriseDTO dto);
}