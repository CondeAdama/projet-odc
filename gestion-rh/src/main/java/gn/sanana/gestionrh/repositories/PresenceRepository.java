package gn.sanana.gestionrh.repositories;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import gn.sanana.gestionrh.modeles.Presence;

public interface PresenceRepository extends JpaRepository<Presence, Long> {
    // Permet de vérifier si l'employé a déjà badgé aujourd'hui dans l'entreprise
    Optional<Presence> findByEmployeIdAndDateJour(Long employeId, LocalDate dateJour);
    
    // Historique des présences par jour (Utile pour le tableau de bord)
    List<Presence> findByDateJour(LocalDate dateJour);
}