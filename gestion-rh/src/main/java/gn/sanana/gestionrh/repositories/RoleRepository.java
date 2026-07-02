package gn.sanana.gestionrh.repositories;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import gn.sanana.gestionrh.modeles.Role;

public interface RoleRepository extends JpaRepository<Role, Long> {
    Optional<Role> findByNom(String nom);
}
