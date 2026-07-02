package gn.sanana.gestionrh.services;

import java.util.List;

import gn.sanana.gestionrh.modeles.FichePaie;

public interface FichePaieService {
    FichePaie genererFichePaieMensuelle(Long employeId, int mois, int annee);
    List<FichePaie> obtenirHistoriqueEmploye(Long employeId);
    FichePaie obtenirParId(Long id);
    List<FichePaie> obtenirToutesLesFiches();
}