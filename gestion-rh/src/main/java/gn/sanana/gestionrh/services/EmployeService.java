package gn.sanana.gestionrh.services;

import java.util.List;

import gn.sanana.gestionrh.dtos.EmployeReponseDTO;
import gn.sanana.gestionrh.dtos.EmployeRequeteDTO;

/**
 * Interface définissant les règles métiers applicables à la gestion du personnel.
 */
public interface EmployeService {
    
    EmployeReponseDTO enregistrerEmploye(EmployeRequeteDTO requete);
    
    List<EmployeReponseDTO> recupererTousLesEmployes();
    
    EmployeReponseDTO recupererEmployeParId(Long id);
    
    EmployeReponseDTO recupererEmployeParMatricule(String matricule);
    
    void supprimerEmploye(Long id);

    EmployeReponseDTO mettreAJourEmploye(Long id, EmployeRequeteDTO requete);
}