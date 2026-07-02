package gn.sanana.gestionrh.controleurs;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import gn.sanana.gestionrh.dtos.ConfigurationEntrepriseDTO;
import gn.sanana.gestionrh.services.ConfigurationEntrepriseService;

@RestController
@RequestMapping("/configuration")
@CrossOrigin(origins = "*")
public class ConfigurationEntrepriseControleur {

    private final ConfigurationEntrepriseService configService;

    public ConfigurationEntrepriseControleur(ConfigurationEntrepriseService configService) {
        this.configService = configService;
    }

    /**
     * GET http://localhost:8080/api/v1/configuration
     */
    @GetMapping
    public ResponseEntity<ConfigurationEntrepriseDTO> obtenirConfiguration() {
        return ResponseEntity.ok(configService.obtenirConfiguration());
    }

    /**
     * PUT http://localhost:8080/api/v1/configuration
     */
    @PutMapping
    public ResponseEntity<ConfigurationEntrepriseDTO> modifierConfiguration(@RequestBody ConfigurationEntrepriseDTO dto) {
        return ResponseEntity.ok(configService.mettreAJourConfiguration(dto));
    }
}
