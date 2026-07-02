package gn.sanana.gestionrh.services;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gn.sanana.gestionrh.dtos.ContratReponseDTO;
import gn.sanana.gestionrh.dtos.ContratRequeteDTO;
import gn.sanana.gestionrh.dtos.EmployeReponseDTO;
import gn.sanana.gestionrh.modeles.Contrat;
import gn.sanana.gestionrh.modeles.Employe;
import gn.sanana.gestionrh.repositories.ContratRepository;
import gn.sanana.gestionrh.repositories.EmployeRepository;

@Service
@Transactional
public class ContratServiceImpl implements ContratService {

    private final ContratRepository contratRepository;
    private final EmployeRepository employeRepository;

    public ContratServiceImpl(ContratRepository contratRepository, EmployeRepository employeRepository) {
        this.contratRepository = contratRepository;
        this.employeRepository = employeRepository;
    }

    @Override
    public ContratReponseDTO creerContrat(ContratRequeteDTO requete) {
        // 1. Vérifier si l'employé existe
        Employe employe = employeRepository.findById(requete.getEmployeId())
                .orElseThrow(() -> new RuntimeException("Impossible de créer le contrat : Employé introuvable."));

        // 2. Règle métier Senior : Désactiver l'ancien contrat actif s'il y en a un (Avenant)
        contratRepository.findByEmployeIdAndStatut(employe.getId(), "ACTIF")
                .ifPresent(ancienContrat -> ancienContrat.setStatut("ARCHIVE"));

        // 3. Mapper et sauvegarder le nouveau contrat
        Contrat contrat = new Contrat();
        contrat.setEmploye(employe);
        contrat.setTypeContrat(requete.getTypeContrat());
        contrat.setSalaireBase(requete.getSalaireBase());
        contrat.setIndemniteTransport(requete.getIndemniteTransport());
        contrat.setIndemniteLogement(requete.getIndemniteLogement());
        contrat.setAutresAvantages(requete.getAutresAvantages());
        contrat.setDateDebut(requete.getDateDebut());
        contrat.setDateFin(requete.getDateFin());
        contrat.setStatut("ACTIF");

        Contrat contratSauvegarde = contratRepository.save(contrat);
        return mapperEntiteVersDto(contratSauvegarde);
    }

    @Override
    public ContratReponseDTO modifierContrat(Long id, ContratRequeteDTO requete) {
        Contrat contrat = contratRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Contrat introuvable."));
        
        contrat.setTypeContrat(requete.getTypeContrat());
        contrat.setSalaireBase(requete.getSalaireBase());
        contrat.setIndemniteTransport(requete.getIndemniteTransport());
        contrat.setIndemniteLogement(requete.getIndemniteLogement());
        contrat.setAutresAvantages(requete.getAutresAvantages());
        contrat.setDateDebut(requete.getDateDebut());
        contrat.setDateFin(requete.getDateFin());

        return mapperEntiteVersDto(contratRepository.save(contrat));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ContratReponseDTO> recupererTousLesContrats() {
        return contratRepository.findAll().stream()
                .map(this::mapperEntiteVersDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public ContratReponseDTO recupererContratActifEmploye(Long employeId) {
        Contrat contrat = contratRepository.findByEmployeIdAndStatut(employeId, "ACTIF")
                .orElseThrow(() -> new RuntimeException("Aucun contrat actif trouvé pour cet employé."));
        return mapperEntiteVersDto(contrat);
    }

    @Override
    public void resilierContrat(Long id) {
        Contrat contrat = contratRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Contrat introuvable."));
        contrat.setStatut("RESILIE");
    }

    private ContratReponseDTO mapperEntiteVersDto(Contrat entite) {
        ContratReponseDTO dto = new ContratReponseDTO();
        dto.setId(entite.getId());
        if (entite.getEmploye() != null) {
            EmployeReponseDTO employeDTO = new EmployeReponseDTO();
            employeDTO.setId(entite.getEmploye().getId());
            employeDTO.setMatricule(entite.getEmploye().getMatricule());
            employeDTO.setNom(entite.getEmploye().getNom());
            employeDTO.setPrenom(entite.getEmploye().getPrenom());
            employeDTO.setPhotoUrl(entite.getEmploye().getPhotoUrl());
            dto.setEmploye(employeDTO);
        }
        dto.setTypeContrat(entite.getTypeContrat());
        dto.setSalaireBase(entite.getSalaireBase());
        dto.setIndemniteTransport(entite.getIndemniteTransport());
        dto.setIndemniteLogement(entite.getIndemniteLogement());
        dto.setAutresAvantages(entite.getAutresAvantages());
        dto.setDateDebut(entite.getDateDebut());
        dto.setDateFin(entite.getDateFin());
        dto.setStatut(entite.getStatut());
        return dto;
    }
}