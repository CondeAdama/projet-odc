package gn.sanana.gestionrh.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import gn.sanana.gestionrh.modeles.Contrat;

/**
 * Interface Repository pour l'entité Contrat.
 * Gère les accès et requêtes vers la table 'contrats'.
 */
@Repository
public interface ContratRepository extends JpaRepository<Contrat, Long> {

    /**
     * Récupère le contrat actif d'un employé spécifique.
     * Essentiel pour la validation des droits d'accès et le calcul de la paie.
     *
     * @param employeId L'identifiant unique de l'employé
     * @param statut Le statut du contrat (généralement 'ACTIF')
     * @return Un Optional contenant le contrat correspondant
     */
    Optional<Contrat> findByEmployeIdAndStatut(Long employeId, String statut);
}