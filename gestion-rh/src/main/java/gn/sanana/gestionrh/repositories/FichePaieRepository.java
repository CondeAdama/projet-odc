package gn.sanana.gestionrh.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import gn.sanana.gestionrh.modeles.FichePaie;

@Repository
public interface FichePaieRepository extends JpaRepository<FichePaie, Long> {
    List<FichePaie> findByEmployeId(Long employeId);
    
    // Évite de générer deux fiches de paie pour le même employé le même mois
    Optional<FichePaie> findByEmployeIdAndPeriodeMoisAndPeriodeAnnee(Long employeId, int mois, int annee);
}