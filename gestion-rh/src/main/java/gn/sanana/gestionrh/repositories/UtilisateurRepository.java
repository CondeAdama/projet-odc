package gn.sanana.gestionrh.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import gn.sanana.gestionrh.modeles.Utilisateur;


public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {
    Optional<Utilisateur> findByUsername(String username);
}