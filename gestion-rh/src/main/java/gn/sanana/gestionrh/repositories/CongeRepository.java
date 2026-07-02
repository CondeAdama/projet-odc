package gn.sanana.gestionrh.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import gn.sanana.gestionrh.modeles.Conge;

@Repository
public interface CongeRepository extends JpaRepository<Conge, Long> {
    // Récupérer l'historique des congés d'un employé spécifique
    List<Conge> findByEmployeId(Long employeId);
    
    // Récupérer les congés par statut (Pratique pour le tableau de bord RH)
    List<Conge> findByStatut(String statut);
}