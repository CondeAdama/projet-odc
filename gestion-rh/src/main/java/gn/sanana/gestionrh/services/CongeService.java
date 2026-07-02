package gn.sanana.gestionrh.services;

import java.util.List;

import gn.sanana.gestionrh.modeles.Conge;

public interface CongeService {
    Conge DemanderConge(Long employeId, Conge conge);
    Conge modifierConge(Long congeId, Conge congeDetails);
    List<Conge> recupererCongesEmploye(Long employeId);
    List<Conge> recupererTousLesConges();
    Conge traiterDemandeConge(Long congeId, String nouveauStatut, String commentaire);
}