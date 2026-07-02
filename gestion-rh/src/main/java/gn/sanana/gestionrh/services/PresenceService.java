package gn.sanana.gestionrh.services;

import java.util.List;

import gn.sanana.gestionrh.modeles.Presence;

public interface PresenceService {
    String enregistrerScanBadge(String matricule, Long localId);
    List<Presence> recupererPresencesDuJour();
}