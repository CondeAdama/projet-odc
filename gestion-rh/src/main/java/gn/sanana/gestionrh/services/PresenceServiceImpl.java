package gn.sanana.gestionrh.services;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gn.sanana.gestionrh.modeles.Employe;
import gn.sanana.gestionrh.modeles.Local;
import gn.sanana.gestionrh.modeles.Presence;
import gn.sanana.gestionrh.repositories.EmployeRepository;
import gn.sanana.gestionrh.repositories.LocalRepository;
import gn.sanana.gestionrh.repositories.PresenceRepository;

@Service
public class PresenceServiceImpl implements PresenceService {

    private final PresenceRepository presenceRepository;
    private final EmployeRepository employeRepository;
    private final LocalRepository localRepository;

    public PresenceServiceImpl(PresenceRepository presenceRepository, 
                               EmployeRepository employeRepository, 
                               LocalRepository localRepository) {
        this.presenceRepository = presenceRepository;
        this.employeRepository = employeRepository;
        this.localRepository = localRepository;
    }

    @Override
    @Transactional
    public String enregistrerScanBadge(String matricule, Long localId) {
        Employe employe = employeRepository.findByMatricule(matricule)
                .orElseThrow(() -> new RuntimeException("Badge ou matricule inconnu."));

        Local local = localRepository.findById(localId)
                .orElseThrow(() -> new RuntimeException("Localisation invalide."));

        LocalDate aujourdHui = LocalDate.now();
        LocalTime heureActuelle = LocalTime.now();

        var presenceOpt = presenceRepository.findByEmployeIdAndDateJour(employe.getId(), aujourdHui);

        if (presenceOpt.isPresent()) {
            Presence presenceExistante = presenceOpt.get();
            if (presenceExistante.getHeureSortie() != null) {
                throw new RuntimeException("Cet employé a déjà signalé sa sortie pour aujourd'hui.");
            }
            presenceExistante.setHeureSortie(heureActuelle);
            presenceRepository.save(presenceExistante);
            return "Départ enregistré avec succès à " + heureActuelle;
        } else {
            Presence nouvellePresence = new Presence();
            nouvellePresence.setEmploye(employe);
            nouvellePresence.setLocal(local);
            nouvellePresence.setDateJour(aujourdHui);
            nouvellePresence.setHeureEntree(heureActuelle);
            
            // Retard si le pointage se fait après 08h30
            if (heureActuelle.isAfter(LocalTime.of(8, 30))) {
                nouvellePresence.setStatut("RETARD");
            } else {
                nouvellePresence.setStatut("EN_REGLE");
            }

            presenceRepository.save(nouvellePresence);
            return "Arrivée enregistrée (" + nouvellePresence.getStatut() + ") à " + heureActuelle;
        }
    }

    @Override
    public List<Presence> recupererPresencesDuJour() {
        return presenceRepository.findByDateJour(LocalDate.now());
    }
}