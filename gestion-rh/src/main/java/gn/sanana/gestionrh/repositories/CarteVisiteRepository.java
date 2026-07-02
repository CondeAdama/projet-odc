package gn.sanana.gestionrh.repositories;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import gn.sanana.gestionrh.modeles.CarteVisite;

public interface CarteVisiteRepository extends JpaRepository<CarteVisite, Long> {
    Optional<CarteVisite> findByNumeroCarte(String numeroCarte);
}
