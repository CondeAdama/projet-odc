package gn.sanana.gestionrh.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import gn.sanana.gestionrh.modeles.Employe;

/**
 * Interface Repository pour l'entité Employe.
 * Gère les accès et requêtes vers la table 'employes'.
 */
@Repository
public interface EmployeRepository extends JpaRepository<Employe, Long> {

    /**
     * Recherche un employé par son matricule unique.
     * Crucial pour le système de pointage par QR Code en temps réel.
     *
     * @param matricule Le matricule de l'employé (Ex: SNG-2026-001)
     * @return Un Optional contenant l'employé s'il existe
     */
    Optional<Employe> findByMatricule(String matricule);

    /**
     * Vérifie si un email professionnel existe déjà dans la base.
     * Utile pour les validations lors de l'inscription d'un nouveau collaborateur.
     */
    boolean existsByEmail(String email);

    /**
     * Vérifie si un matricule existe déjà dans la base.
     */
    boolean existsByMatricule(String matricule);
}