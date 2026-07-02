package gn.sanana.gestionrh.securite;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import gn.sanana.gestionrh.modeles.Utilisateur;
import gn.sanana.gestionrh.repositories.UtilisateurRepository;

@Service
public class DetailsUtilisateurService implements UserDetailsService {

    private final UtilisateurRepository utilisateurRepository;

    public DetailsUtilisateurService(UtilisateurRepository utilisateurRepository) {
        this.utilisateurRepository = utilisateurRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        Utilisateur utilisateur = utilisateurRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("Utilisateur non trouvé avec l'email : " + username));

        if (!utilisateur.isActif()) {
            throw new RuntimeException("Ce compte utilisateur a été désactivé.");
        }

        // Conversion de nos rôles en autorités reconnues par Spring Security
        List<SimpleGrantedAuthority> autorites = utilisateur.getRoles().stream()
                .map(role -> new SimpleGrantedAuthority(role.getNom()))
                .collect(Collectors.toList());

        return new UtilisateurPrincipal(utilisateur, autorites);
    }
}