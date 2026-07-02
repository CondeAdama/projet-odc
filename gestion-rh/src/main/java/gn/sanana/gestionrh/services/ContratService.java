package gn.sanana.gestionrh.services;

import java.util.List;

import gn.sanana.gestionrh.dtos.ContratReponseDTO;
import gn.sanana.gestionrh.dtos.ContratRequeteDTO;

public interface ContratService {
    ContratReponseDTO creerContrat(ContratRequeteDTO requete);
    ContratReponseDTO modifierContrat(Long id, ContratRequeteDTO requete);
    List<ContratReponseDTO> recupererTousLesContrats();
    ContratReponseDTO recupererContratActifEmploye(Long employeId);
    void resilierContrat(Long id);
}