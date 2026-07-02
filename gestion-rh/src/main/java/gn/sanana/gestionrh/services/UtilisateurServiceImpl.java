package gn.sanana.gestionrh.services;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gn.sanana.gestionrh.dtos.UtilisateurReponseDTO;
import gn.sanana.gestionrh.dtos.UtilisateurRequeteDTO;
import gn.sanana.gestionrh.modeles.Employe;
import gn.sanana.gestionrh.modeles.Role;
import gn.sanana.gestionrh.modeles.Utilisateur;
import gn.sanana.gestionrh.repositories.EmployeRepository;
import gn.sanana.gestionrh.repositories.RoleRepository;
import gn.sanana.gestionrh.repositories.UtilisateurRepository;

@Service
@Transactional
public class UtilisateurServiceImpl implements UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;
    private final EmployeRepository employeRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public UtilisateurServiceImpl(UtilisateurRepository utilisateurRepository,
                                  EmployeRepository employeRepository,
                                  RoleRepository roleRepository,
                                  PasswordEncoder passwordEncoder) {
        this.utilisateurRepository = utilisateurRepository;
        this.employeRepository = employeRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public UtilisateurReponseDTO creerUtilisateur(UtilisateurRequeteDTO requete) {
        if (utilisateurRepository.findByUsername(requete.getUsername()).isPresent()) {
            throw new RuntimeException("Ce nom d'utilisateur est déjà pris.");
        }

        Employe employe = employeRepository.findById(requete.getEmployeId())
                .orElseThrow(() -> new RuntimeException("Employé introuvable"));

        Utilisateur utilisateur = new Utilisateur();
        utilisateur.setUsername(requete.getUsername());
        utilisateur.setPassword(passwordEncoder.encode(requete.getPassword()));
        utilisateur.setEmploye(employe);
        utilisateur.setActif(requete.isActif());

        Set<Role> roles = new HashSet<>();
        for (String roleNom : requete.getRoles()) {
            Role role = roleRepository.findByNom(roleNom)
                    .orElseGet(() -> {
                        Role newRole = new Role();
                        newRole.setNom(roleNom);
                        return roleRepository.save(newRole);
                    });
            roles.add(role);
        }
        utilisateur.setRoles(roles);

        Utilisateur saved = utilisateurRepository.save(utilisateur);
        return mapToDto(saved);
    }

    @Override
    public UtilisateurReponseDTO modifierUtilisateur(Long id, UtilisateurRequeteDTO requete) {
        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        utilisateur.setUsername(requete.getUsername());
        
        if (requete.getPassword() != null && !requete.getPassword().isEmpty()) {
            utilisateur.setPassword(passwordEncoder.encode(requete.getPassword()));
        }
        
        utilisateur.setActif(requete.isActif());

        Employe employe = employeRepository.findById(requete.getEmployeId())
                .orElseThrow(() -> new RuntimeException("Employé introuvable"));
        utilisateur.setEmploye(employe);

        Set<Role> roles = new HashSet<>();
        for (String roleNom : requete.getRoles()) {
            Role role = roleRepository.findByNom(roleNom)
                    .orElseGet(() -> {
                        Role newRole = new Role();
                        newRole.setNom(roleNom);
                        return roleRepository.save(newRole);
                    });
            roles.add(role);
        }
        utilisateur.setRoles(roles);

        Utilisateur saved = utilisateurRepository.save(utilisateur);
        return mapToDto(saved);
    }

    @Override
    public void supprimerUtilisateur(Long id) {
        utilisateurRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UtilisateurReponseDTO> obtenirTousLesUtilisateurs() {
        return utilisateurRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public UtilisateurReponseDTO changerStatut(Long id, boolean actif) {
        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
        utilisateur.setActif(actif);
        Utilisateur saved = utilisateurRepository.save(utilisateur);
        return mapToDto(saved);
    }

    private UtilisateurReponseDTO mapToDto(Utilisateur utilisateur) {
        UtilisateurReponseDTO dto = new UtilisateurReponseDTO();
        dto.setId(utilisateur.getId());
        dto.setUsername(utilisateur.getUsername());
        dto.setActif(utilisateur.isActif());
        
        if (utilisateur.getEmploye() != null) {
            dto.setEmployeId(utilisateur.getEmploye().getId());
            dto.setEmployeNom(utilisateur.getEmploye().getNom());
            dto.setEmployePrenom(utilisateur.getEmploye().getPrenom());
        }

        Set<String> roleNoms = utilisateur.getRoles().stream()
                .map(Role::getNom)
                .collect(Collectors.toSet());
        dto.setRoles(roleNoms);

        return dto;
    }
}
