package gn.sanana.gestionrh.services;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gn.sanana.gestionrh.dtos.EmployeReponseDTO;
import gn.sanana.gestionrh.dtos.EmployeRequeteDTO;
import gn.sanana.gestionrh.modeles.Employe;
import gn.sanana.gestionrh.repositories.EmployeRepository;

/**
 * Implémentation concrète et sécurisée du service Employe.
 */
@Service
@Transactional
public class EmployeServiceImpl implements EmployeService {

    private final EmployeRepository employeRepository;

    // Injection par constructeur (Standard recommandé en production)
    public EmployeServiceImpl(EmployeRepository employeRepository) {
        this.employeRepository = employeRepository;
    }

    @Override
    public EmployeReponseDTO enregistrerEmploye(EmployeRequeteDTO requete) {
        // Règle métier 1 : Interdiction d'avoir des doublons sur le matricule
        if (employeRepository.existsByMatricule(requete.getMatricule())) {
            throw new RuntimeException("Le matricule " + requete.getMatricule() + " est déjà attribué au sein de SANANA GROUP.");
        }

        // Règle métier 2 : Interdiction d'avoir des doublons sur l'email
        if (employeRepository.existsByEmail(requete.getEmail())) {
            throw new RuntimeException("L'adresse email " + requete.getEmail() + " est déjà utilisée.");
        }

        // Conversion DTO -> Entité
        Employe employe = new Employe();
        mapperDtoVersEntite(requete, employe);

        Employe employeSauvegarde = employeRepository.save(employe);
        return mapperEntiteVersDto(employeSauvegarde);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EmployeReponseDTO> recupererTousLesEmployes() {
        return employeRepository.findAll().stream()
                .map(this::mapperEntiteVersDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public EmployeReponseDTO recupererEmployeParId(Long id) {
        Employe employe = employeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Collaborateur introuvable avec l'ID : " + id));
        return mapperEntiteVersDto(employe);
    }

    @Override
    @Transactional(readOnly = true)
    public EmployeReponseDTO recupererEmployeParMatricule(String matricule) {
        Employe employe = employeRepository.findByMatricule(matricule)
                .orElseThrow(() -> new RuntimeException("Aucun collaborateur ne possède le matricule : " + matricule));
        return mapperEntiteVersDto(employe);
    }

    @Override
    public void supprimerEmploye(Long id) {
        if (!employeRepository.existsById(id)) {
            throw new RuntimeException("Impossible de supprimer : Collaborateur introuvable.");
        }
        employeRepository.deleteById(id);
    }

    @Override
    @Transactional
    public EmployeReponseDTO mettreAJourEmploye(Long id, EmployeRequeteDTO requete) {
        // 1. Vérifier si l'employé existe
        Employe employeExistante = employeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employé introuvable avec l'ID : " + id));

        // 2. Mettre à jour les champs avec les données du DTO (En appliquant les normes de formatage)
        employeExistante.setMatricule(requete.getMatricule());
        employeExistante.setNom(requete.getNom().toUpperCase()); // Norme RH : Majuscules pour le nom
        employeExistante.setPrenom(requete.getPrenom());
        employeExistante.setEmail(requete.getEmail().toLowerCase()); // Norme : Minuscules pour l'email
        employeExistante.setTelephone(requete.getTelephone());
        employeExistante.setDateNaissance(requete.getDateNaissance());
        employeExistante.setDepartement(requete.getDepartement());
        employeExistante.setPoste(requete.getPoste());
        employeExistante.setPhotoUrl(requete.getPhotoUrl());
        if (requete.getStatut() != null) {
            employeExistante.setStatut(requete.getStatut());
        }

        // 3. Sauvegarder les modifications
        Employe employeMisAJour = employeRepository.save(employeExistante);

        // 4. Utilisation de la méthode de mapping existante et harmonisée
        return mapperEntiteVersDto(employeMisAJour); 
    }

    // ====================================================================
    // MÉTHODES DE MAPPING (UTILITAIRES PRIVÉS HARMONISÉS)
    // ====================================================================
    private void mapperDtoVersEntite(EmployeRequeteDTO dto, Employe entite) {
        entite.setMatricule(dto.getMatricule());
        entite.setNom(dto.getNom().toUpperCase()); 
        entite.setPrenom(dto.getPrenom());
        entite.setEmail(dto.getEmail().toLowerCase()); 
        entite.setTelephone(dto.getTelephone());
        entite.setDateNaissance(dto.getDateNaissance());
        entite.setDepartement(dto.getDepartement());
        entite.setPoste(dto.getPoste());
        entite.setPhotoUrl(dto.getPhotoUrl());
        if (dto.getStatut() != null) {
            entite.setStatut(dto.getStatut());
        }
    }

    private EmployeReponseDTO mapperEntiteVersDto(Employe entite) {
        EmployeReponseDTO dto = new EmployeReponseDTO();
        dto.setId(entite.getId());
        dto.setMatricule(entite.getMatricule());
        dto.setNom(entite.getNom());
        dto.setPrenom(entite.getPrenom());
        dto.setEmail(entite.getEmail());
        dto.setTelephone(entite.getTelephone());
        dto.setDateNaissance(entite.getDateNaissance());
        dto.setDepartement(entite.getDepartement());
        dto.setPoste(entite.getPoste());
        dto.setPhotoUrl(entite.getPhotoUrl());
        dto.setStatut(entite.getStatut());
        return dto;
    }
}