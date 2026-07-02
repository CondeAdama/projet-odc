package gn.sanana.gestionrh.services;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gn.sanana.gestionrh.modeles.Conge;
import gn.sanana.gestionrh.modeles.Employe;
import gn.sanana.gestionrh.repositories.CongeRepository;
import gn.sanana.gestionrh.repositories.EmployeRepository;

@Service
public class CongeServiceImpl implements CongeService {

    private final CongeRepository congeRepository;
    private final EmployeRepository employeRepository;

    public CongeServiceImpl(CongeRepository congeRepository, EmployeRepository employeRepository) {
        this.congeRepository = congeRepository;
        this.employeRepository = employeRepository;
    }

    @Override
    @Transactional
    public Conge DemanderConge(Long employeId, Conge conge) {
        Employe employe = employeRepository.findById(employeId)
                .orElseThrow(() -> new RuntimeException("Employé introuvable."));
        
        // Validation simple : la date de début doit être avant la date de fin
        if (conge.getDateDebut().isAfter(conge.getDateFin())) {
            throw new IllegalArgumentException("La date de début doit être antérieure à la date de fin.");
        }

        conge.setEmploye(employe);
        conge.setStatut("EN_ATTENTE");
        return congeRepository.save(conge);
    }

    @Override
    @Transactional
    public Conge modifierConge(Long congeId, Conge congeDetails) {
        Conge conge = congeRepository.findById(congeId)
                .orElseThrow(() -> new RuntimeException("Demande de congé introuvable."));
        
        if (!"EN_ATTENTE".equals(conge.getStatut())) {
            throw new IllegalStateException("Impossible de modifier une demande déjà traitée.");
        }

        if (congeDetails.getDateDebut().isAfter(congeDetails.getDateFin())) {
            throw new IllegalArgumentException("La date de début doit être antérieure à la date de fin.");
        }

        conge.setTypeConge(congeDetails.getTypeConge());
        conge.setDateDebut(congeDetails.getDateDebut());
        conge.setDateFin(congeDetails.getDateFin());
        conge.setMotif(congeDetails.getMotif());
        
        return congeRepository.save(conge);
    }

    @Override
    public List<Conge> recupererCongesEmploye(Long employeId) {
        return congeRepository.findByEmployeId(employeId);
    }

    @Override
    public List<Conge> recupererTousLesConges() {
        return congeRepository.findAll();
    }

    @Override
    @Transactional
    public Conge traiterDemandeConge(Long congeId, String nouveauStatut, String commentaire) {
        Conge conge = congeRepository.findById(congeId)
                .orElseThrow(() -> new RuntimeException("Demande de congé introuvable."));

        if (!nouveauStatut.equals("APPROUVE") && !nouveauStatut.equals("REFUSE")) {
            throw new IllegalArgumentException("Statut de traitement invalide.");
        }

        conge.setStatut(nouveauStatut);
        conge.setCommentaireRh(commentaire);
        return congeRepository.save(conge);
    }
}