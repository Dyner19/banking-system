package com.banking.service;

import com.banking.dto.ClientDTO;
import com.banking.entity.Client;
import com.banking.entity.User;
import com.banking.enums.Role;
import com.banking.enums.StatutClient;
import com.banking.repository.ClientRepository;
import com.banking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.text.Normalizer;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ClientService {

    private final ClientRepository clientRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JournalAuditService auditService;
    private final NotificationService notificationService;
    private final com.banking.repository.CompteRepository compteRepository;
    private final com.banking.repository.TransactionRepository transactionRepository;

    private static final String CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#";
    private static final SecureRandom RANDOM = new SecureRandom();

    @Transactional(readOnly = true)
    public List<Client> getAll() {
        return clientRepository.findAllWithRelations();
    }

    @Transactional(readOnly = true)
    public Client getById(Long id) {
        return clientRepository.findByIdWithRelations(id)
                .orElseThrow(() -> new RuntimeException("Client non trouvé avec l'ID : " + id));
    }

    @Transactional(readOnly = true)
    public List<Client> search(String query) {
        return clientRepository.search(query);
    }

    /**
     * Crée un client ET un compte User (role=CLIENT) associé.
     * Les credentials sont retournés dans le DTO — à communiquer au client.
     */
    @Transactional
    public ClientDTO create(ClientDTO dto, User currentUser) {
        if (clientRepository.existsByCin(dto.getCin())) {
            throw new RuntimeException("Un client avec ce CIN existe déjà : " + dto.getCin());
        }

        // 1. Générer le code client unique (CLI-XXXXXX)
        String clientCode = genererClientCode();

        // 2. Générer le login (cli.nom.prenom, normalisé sans accents)
        String loginBase = "cli." + normaliser(dto.getNom()) + "." + normaliser(dto.getPrenom());
        String login = loginBase.toLowerCase().replaceAll("[^a-z0-9.]", "");
        // S'assurer de l'unicité du login
        login = genererLoginUnique(login);

        // 3. Générer le mot de passe temporaire (12 chars sécurisé)
        String motDePasseEnClair = genererMotDePasse(12);

        // 4. Créer l'utilisateur CLIENT
        // Important : convertir les champs vides en null pour respecter les contraintes UNIQUE
        String emailSanitize = (dto.getEmail() != null && !dto.getEmail().isBlank()) ? dto.getEmail().trim() : null;
        String telephoneSanitize = (dto.getTelephone() != null && !dto.getTelephone().isBlank()) ? dto.getTelephone().trim() : null;

        User userClient = User.builder()
                .login(login)
                .motDePasse(passwordEncoder.encode(motDePasseEnClair))
                .nomComplet(dto.getNom() + " " + dto.getPrenom())
                .email(emailSanitize)
                .role(Role.CLIENT)
                .actif(true)
                .doitChangerMotDePasse(true)
                .build();
        User savedUser = userRepository.save(userClient);

        // 5. Créer le client lié
        Client client = Client.builder()
                .nom(dto.getNom())
                .prenom(dto.getPrenom())
                .cin(dto.getCin())
                .telephone(telephoneSanitize)
                .email(emailSanitize)
                .adresse((dto.getAdresse() != null && !dto.getAdresse().isBlank()) ? dto.getAdresse().trim() : null)
                .statut(StatutClient.ACTIF)
                .clientCode(clientCode)
                .motDePasseClair(motDePasseEnClair)
                .userAccount(savedUser)
                .creePar(currentUser)
                .build();

        Client saved = clientRepository.save(client);

        // 6. Audit & notifications
        auditService.log("CRÉATION_CLIENT",
                "Client créé : " + saved.getNom() + " " + saved.getPrenom()
                + " (CIN: " + saved.getCin() + ", Code: " + clientCode
                + ", Login: " + login + ")",
                currentUser.getId());

        notificationService.notifierAdmin(
                "Nouveau client créé",
                "L'agent " + currentUser.getNomComplet() + " a créé le client "
                + saved.getNom() + " " + saved.getPrenom() + " (" + clientCode + ")",
                "CLIENT:" + saved.getId());

        log.info("Client créé : {} {} | Code: {} | Login: {}", saved.getNom(), saved.getPrenom(), clientCode, login);

        // 7. Retourner le DTO avec credentials (une seule fois)
        ClientDTO response = toDTO(saved);
        response.setMotDePasseTemporaire(motDePasseEnClair); // Mot de passe en clair — affiché une seule fois
        response.setLoginGenere(login);
        return response;
    }

    @Transactional
    public Client update(Long id, ClientDTO dto, User currentUser) {
        Client client = getById(id);
        client.setNom(dto.getNom());
        client.setPrenom(dto.getPrenom());
        String emailUpd = (dto.getEmail() != null && !dto.getEmail().isBlank()) ? dto.getEmail().trim() : null;
        String telephoneUpd = (dto.getTelephone() != null && !dto.getTelephone().isBlank()) ? dto.getTelephone().trim() : null;
        client.setTelephone(telephoneUpd);
        client.setEmail(emailUpd);
        client.setAdresse((dto.getAdresse() != null && !dto.getAdresse().isBlank()) ? dto.getAdresse().trim() : null);

        // Mettre à jour aussi le User associé si besoin
        if (client.getUserAccount() != null) {
            User userClient = client.getUserAccount();
            userClient.setNomComplet(dto.getNom() + " " + dto.getPrenom());
            userClient.setEmail(emailUpd);
            userRepository.save(userClient);
        }

        Client saved = clientRepository.save(client);
        auditService.log("MODIFICATION_CLIENT",
                "Client modifié : " + saved.getNom() + " " + saved.getPrenom(),
                currentUser.getId());
        return saved;
    }

    @Transactional
    public Client changeStatut(Long id, StatutClient statut, User currentUser) {
        Client client = getById(id);
        StatutClient ancien = client.getStatut();
        client.setStatut(statut);

        // Activer/désactiver le compte User associé
        if (client.getUserAccount() != null) {
            client.getUserAccount().setActif(statut == StatutClient.ACTIF);
            userRepository.save(client.getUserAccount());
        }

        Client saved = clientRepository.save(client);
        auditService.log("CHANGEMENT_STATUT_CLIENT",
                "Client " + saved.getNom() + " : " + ancien + " → " + statut,
                currentUser.getId());
        return saved;
    }

    @Transactional
    public void supprimer(Long id, User currentUser) {
        Client client = getById(id);
        if (client.getComptes() != null) {
            for (com.banking.entity.Compte compte : client.getComptes()) {
                List<com.banking.entity.Transaction> transactions = transactionRepository.findByCompte(compte.getNumCompte());
                transactionRepository.deleteAll(transactions);
            }
            compteRepository.deleteAll(client.getComptes());
        }
        // Supprimer aussi le User associé
        if (client.getUserAccount() != null) {
            User userClient = client.getUserAccount();
            client.setUserAccount(null);
            clientRepository.save(client);
            userRepository.delete(userClient);
        }
        clientRepository.delete(client);
        auditService.log("SUPPRESSION_CLIENT",
                "Client " + client.getNom() + " " + client.getPrenom() + " supprimé",
                currentUser.getId());
    }

    /**
     * Réinitialise le mot de passe d'un User (client ou autre) par self-service
     */
    @Transactional
    public void reinitialiserMotDePasse(String login, String nouveauMotDePasse) {
        User user = userRepository.findByLogin(login)
                .orElseThrow(() -> new RuntimeException("Identifiant introuvable : " + login));

        if (nouveauMotDePasse == null || nouveauMotDePasse.length() < 6) {
            throw new RuntimeException("Le mot de passe doit contenir au moins 6 caractères");
        }

        user.setMotDePasse(passwordEncoder.encode(nouveauMotDePasse));
        user.setDoitChangerMotDePasse(false);
        userRepository.save(user);

        // Mettre à jour aussi le mot de passe en clair sur le profil client
        clientRepository.findByUserAccountId(user.getId()).ifPresent(client -> {
            client.setMotDePasseClair(nouveauMotDePasse);
            clientRepository.save(client);
        });

        log.info("Mot de passe réinitialisé pour login={}", login);
    }

    /**
     * Retourne le profil du CLIENT connecté (via sa relation OneToOne avec User)
     */
    @Transactional(readOnly = true)
    public ClientDTO getProfilClient(User currentUser) {
        Client client = clientRepository.findByUserAccountId(currentUser.getId())
                .orElseThrow(() -> new RuntimeException("Profil client introuvable"));
        // Recharger avec les relations
        client = clientRepository.findByIdWithRelations(client.getId())
                .orElseThrow(() -> new RuntimeException("Erreur chargement profil"));
        return toDTO(client);
    }

    // ─────────────────────────────────────────────────
    //  Conversion DTO
    // ─────────────────────────────────────────────────

    public ClientDTO toDTO(Client client) {
        ClientDTO dto = new ClientDTO();
        dto.setId(client.getId());
        dto.setNom(client.getNom());
        dto.setPrenom(client.getPrenom());
        dto.setCin(client.getCin());
        dto.setTelephone(client.getTelephone());
        dto.setEmail(client.getEmail());
        dto.setAdresse(client.getAdresse());
        dto.setStatut(client.getStatut().name());
        dto.setDateCreation(client.getDateCreation().toString());
        dto.setCreeParNom(client.getCreePar() != null ? client.getCreePar().getNomComplet() : null);
        dto.setNombreComptes(client.getComptes() != null ? client.getComptes().size() : 0);
        dto.setClientCode(client.getClientCode());
        // Identifiants toujours retournés (visibles par agent/admin)
        dto.setLoginGenere(client.getUserAccount() != null ? client.getUserAccount().getLogin() : null);
        dto.setMotDePasseTemporaire(client.getMotDePasseClair());
        return dto;
    }

    // ─────────────────────────────────────────────────
    //  Utilitaires de génération
    // ─────────────────────────────────────────────────

    private String genererClientCode() {
        String code;
        do {
            String uid = UUID.randomUUID().toString().replace("-", "").toUpperCase().substring(0, 6);
            code = "CLI-" + uid;
        } while (clientRepository.existsByClientCode(code));
        return code;
    }

    private String genererLoginUnique(String base) {
        String candidate = base;
        int suffix = 1;
        while (userRepository.existsByLogin(candidate)) {
            candidate = base + suffix;
            suffix++;
        }
        return candidate;
    }

    private String genererMotDePasse(int longueur) {
        StringBuilder sb = new StringBuilder(longueur);
        for (int i = 0; i < longueur; i++) {
            sb.append(CHARS.charAt(RANDOM.nextInt(CHARS.length())));
        }
        return sb.toString();
    }

    private String normaliser(String texte) {
        if (texte == null) return "";
        String normalized = Normalizer.normalize(texte, Normalizer.Form.NFD);
        return normalized.replaceAll("\\p{M}", "").replaceAll("[^a-zA-Z0-9]", "");
    }
}
