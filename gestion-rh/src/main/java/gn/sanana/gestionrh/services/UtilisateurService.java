package gn.sanana.gestionrh.services;

import java.util.List;
import gn.sanana.gestionrh.dtos.UtilisateurReponseDTO;
import gn.sanana.gestionrh.dtos.UtilisateurRequeteDTO;

public interface UtilisateurService {
    UtilisateurReponseDTO creerUtilisateur(UtilisateurRequeteDTO requete);
    UtilisateurReponseDTO modifierUtilisateur(Long id, UtilisateurRequeteDTO requete);
    void supprimerUtilisateur(Long id);
    List<UtilisateurReponseDTO> obtenirTousLesUtilisateurs();
    UtilisateurReponseDTO changerStatut(Long id, boolean actif);
}
