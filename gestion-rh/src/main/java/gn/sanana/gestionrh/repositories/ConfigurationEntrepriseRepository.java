package gn.sanana.gestionrh.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import gn.sanana.gestionrh.modeles.ConfigurationEntreprise;

@Repository
public interface ConfigurationEntrepriseRepository extends JpaRepository<ConfigurationEntreprise, Long> {
    // Cette table ne contiendra qu'une seule ligne (la config unique du groupe)
}