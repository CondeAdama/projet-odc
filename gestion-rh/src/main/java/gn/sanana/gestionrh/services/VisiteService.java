package gn.sanana.gestionrh.services;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gn.sanana.gestionrh.modeles.CarteVisite;
import gn.sanana.gestionrh.modeles.Visite;
import gn.sanana.gestionrh.modeles.Visiteur;
import gn.sanana.gestionrh.repositories.CarteVisiteRepository;
import gn.sanana.gestionrh.repositories.VisiteRepository;
import gn.sanana.gestionrh.repositories.VisiteurRepository;

@Service
@Transactional
public class VisiteService {

    private final VisiteRepository visiteRepository;
    private final VisiteurRepository visiteurRepository;
    private final CarteVisiteRepository carteVisiteRepository;

    public VisiteService(VisiteRepository visiteRepository, VisiteurRepository visiteurRepository, CarteVisiteRepository carteVisiteRepository) {
        this.visiteRepository = visiteRepository;
        this.visiteurRepository = visiteurRepository;
        this.carteVisiteRepository = carteVisiteRepository;
    }

    public Visiteur enregistrerVisiteur(Visiteur visiteur) {
        return visiteurRepository.save(visiteur);
    }

    public List<Visiteur> listerVisiteurs() {
        return visiteurRepository.findAll();
    }

    public CarteVisite ajouterCarteVisite(CarteVisite carte) {
        return carteVisiteRepository.save(carte);
    }

    public List<CarteVisite> listerCartesVisite() {
        return carteVisiteRepository.findAll();
    }

    public Visite demarrerVisite(Long visiteurId, Long carteId, String motif) {
        Visiteur visiteur = visiteurRepository.findById(visiteurId)
                .orElseThrow(() -> new RuntimeException("Visiteur introuvable"));
        
        CarteVisite carte = carteVisiteRepository.findById(carteId)
                .orElseThrow(() -> new RuntimeException("Carte introuvable"));
        
        if (!"DISPONIBLE".equals(carte.getStatut())) {
            throw new RuntimeException("La carte n'est pas disponible.");
        }

        carte.setStatut("ASSIGNEE");
        carteVisiteRepository.save(carte);

        Visite visite = new Visite();
        visite.setVisiteur(visiteur);
        visite.setCarteVisite(carte);
        visite.setMotif(motif);
        visite.setDateHeureEntree(LocalDateTime.now());
        visite.setStatut("EN_COURS");

        return visiteRepository.save(visite);
    }

    public Visite cloturerVisite(Long visiteId) {
        Visite visite = visiteRepository.findById(visiteId)
                .orElseThrow(() -> new RuntimeException("Visite introuvable"));

        if ("TERMINEE".equals(visite.getStatut())) {
            throw new RuntimeException("La visite est déjà terminée.");
        }

        visite.setStatut("TERMINEE");
        visite.setDateHeureSortie(LocalDateTime.now());

        CarteVisite carte = visite.getCarteVisite();
        carte.setStatut("DISPONIBLE");
        carteVisiteRepository.save(carte);

        return visiteRepository.save(visite);
    }

    public List<Visite> listerToutesLesVisites() {
        return visiteRepository.findAll();
    }
}
