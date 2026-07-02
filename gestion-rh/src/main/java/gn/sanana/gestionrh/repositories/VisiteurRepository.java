package gn.sanana.gestionrh.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import gn.sanana.gestionrh.modeles.Visiteur;

public interface VisiteurRepository extends JpaRepository<Visiteur, Long> {
}
