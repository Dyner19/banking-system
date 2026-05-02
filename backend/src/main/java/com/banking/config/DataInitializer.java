package com.banking.config;

import com.banking.entity.User;
import com.banking.enums.Role;
import com.banking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        String defaultPassword = passwordEncoder.encode("password");

        // Créer ou mettre à jour l'utilisateur admin
        createOrUpdateUser("admin", "Administrateur Système", Role.ADMIN, defaultPassword);

        // Créer ou mettre à jour l'utilisateur agent1
        createOrUpdateUser("agent1", "Ahmed Bennani", Role.AGENT_BANCAIRE, defaultPassword);

        // Créer ou mettre à jour l'utilisateur chef1
        createOrUpdateUser("chef1", "Fatima Zahra El Alaoui", Role.CHEF_AGENCE, defaultPassword);

        log.info("Utilisateurs de test vérifiés/créés (mot de passe : password)");
    }

    private void createOrUpdateUser(String login, String nomComplet, Role role, String encodedPassword) {
        Optional<User> existing = userRepository.findByLogin(login);
        if (existing.isPresent()) {
            // Réinitialiser le mot de passe au cas où il aurait été corrompu
            User user = existing.get();
            user.setMotDePasse(encodedPassword);
            user.setActif(true);
            userRepository.save(user);
            log.info("Mot de passe réinitialisé pour l'utilisateur : {}", login);
        } else {
            userRepository.save(User.builder()
                    .login(login)
                    .motDePasse(encodedPassword)
                    .nomComplet(nomComplet)
                    .role(role)
                    .actif(true)
                    .build());
            log.info("Utilisateur créé : {}", login);
        }
    }
}
