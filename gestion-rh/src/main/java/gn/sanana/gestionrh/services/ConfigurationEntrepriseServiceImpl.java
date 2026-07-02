package gn.sanana.gestionrh.services;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gn.sanana.gestionrh.dtos.ConfigurationEntrepriseDTO;
import gn.sanana.gestionrh.modeles.ConfigurationEntreprise;
import gn.sanana.gestionrh.repositories.ConfigurationEntrepriseRepository;

@Service
@Transactional
public class ConfigurationEntrepriseServiceImpl implements ConfigurationEntrepriseService {

    private final ConfigurationEntrepriseRepository configRepository;

    public ConfigurationEntrepriseServiceImpl(ConfigurationEntrepriseRepository configRepository) {
        this.configRepository = configRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public ConfigurationEntrepriseDTO obtenirConfiguration() {
        // S'il n'y a pas encore de configuration, on en initialise une par défaut pour éviter un plantage
        ConfigurationEntreprise config = configRepository.findAll().stream().findFirst()
                .orElseGet(() -> {
                    ConfigurationEntreprise nouvelleConfig = new ConfigurationEntreprise();
                    nouvelleConfig.setNomEntreprise("SANANA GROUP");
                    nouvelleConfig.setAdresse("Conakry, Guinée");
                    nouvelleConfig.setTelephone("+22400000000");
                    nouvelleConfig.setDevise("GNF");
                    return configRepository.save(nouvelleConfig);
                });
        return mapperVersDto(config);
    }

    @Override
    public ConfigurationEntrepriseDTO mettreAJourConfiguration(ConfigurationEntrepriseDTO dto) {
        ConfigurationEntreprise config = configRepository.findAll().stream().findFirst()
                .orElse(new ConfigurationEntreprise());
        
        config.setNomEntreprise(dto.getNomEntreprise());
        config.setAdresse(dto.getAdresse());
        config.setTelephone(dto.getTelephone());
        config.setLogoUrl(dto.getLogoUrl());
        config.setDevise(dto.getDevise());

        return mapperVersDto(configRepository.save(config));
    }

    private ConfigurationEntrepriseDTO mapperVersDto(ConfigurationEntreprise entite) {
        ConfigurationEntrepriseDTO dto = new ConfigurationEntrepriseDTO();
        dto.setId(entite.getId());
        dto.setNomEntreprise(entite.getNomEntreprise());
        dto.setAdresse(entite.getAdresse());
        dto.setTelephone(entite.getTelephone());
        dto.setLogoUrl(entite.getLogoUrl());
        dto.setDevise(entite.getDevise());
        return dto;
    }
}