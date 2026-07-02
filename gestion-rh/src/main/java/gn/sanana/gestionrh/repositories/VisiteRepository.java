package gn.sanana.gestionrh.repositories;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import gn.sanana.gestionrh.modeles.Visite;

public interface VisiteRepository extends JpaRepository<Visite, Long> {
    List<Visite> findByStatut(String statut);
}
