package gn.sanana.gestionrh.controleurs;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import gn.sanana.gestionrh.modeles.Local;
import gn.sanana.gestionrh.repositories.LocalRepository;

@RestController
@RequestMapping("/locaux")
@CrossOrigin(origins = "*")
public class LocalControleur {

    private final LocalRepository localRepository;

    public LocalControleur(LocalRepository localRepository) {
        this.localRepository = localRepository;
    }

    /**
     * GET http://localhost:8080/api/v1/locaux
     */
    @GetMapping
    public ResponseEntity<List<Local>> obtenirLocaux() {
        return ResponseEntity.ok(localRepository.findAll());
    }
}
