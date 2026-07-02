package gn.sanana.gestionrh.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import gn.sanana.gestionrh.modeles.Local;

public interface LocalRepository extends JpaRepository<Local, Long> {
    Optional<Local> findByNomLocal(String nomLocal);
}