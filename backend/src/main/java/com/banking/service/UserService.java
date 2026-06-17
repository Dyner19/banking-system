package com.banking.service;

import com.banking.dto.UserDTO;
import com.banking.entity.User;
import com.banking.enums.Role;
import com.banking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JournalAuditService auditService;

    @Transactional(readOnly = true)
    public List<User> getAll() {
        return userRepository.findAll();
    }

    @Transactional(readOnly = true)
    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'ID : " + id));
    }

    @Transactional
    public User create(UserDTO dto, User currentUser) {
        if (userRepository.existsByLogin(dto.getLogin())) {
            throw new RuntimeException("Le login '" + dto.getLogin() + "' est déjà utilisé");
        }

        User user = User.builder()
                .login(dto.getLogin())
                .motDePasse(passwordEncoder.encode(dto.getMotDePasse()))
                .nomComplet(dto.getNomComplet())
                .role(Role.valueOf(dto.getRole()))
                .actif(true)
                .build();

        User saved = userRepository.save(user);
        auditService.log("CRÉATION_UTILISATEUR",
                "Utilisateur créé : " + saved.getNomComplet() + " (Login: " + saved.getLogin() + ", Rôle: " + saved.getRole() + ")",
                currentUser.getId());
        return saved;
    }

    @Transactional
    public User update(Long id, UserDTO dto, User currentUser) {
        User user = getById(id);
        user.setNomComplet(dto.getNomComplet());
        user.setRole(Role.valueOf(dto.getRole()));

        if (dto.getMotDePasse() != null && !dto.getMotDePasse().isBlank()) {
            user.setMotDePasse(passwordEncoder.encode(dto.getMotDePasse()));
        }

        User saved = userRepository.save(user);
        auditService.log("MODIFICATION_UTILISATEUR",
                "Utilisateur modifié : " + saved.getNomComplet(),
                currentUser.getId());
        return saved;
    }

    @Transactional
    public User toggleActif(Long id, User currentUser) {
        User user = getById(id);
        user.setActif(!user.getActif());

        User saved = userRepository.save(user);
        auditService.log("TOGGLE_UTILISATEUR",
                "Utilisateur " + saved.getNomComplet() + " : " + (saved.getActif() ? "Activé" : "Désactivé"),
                currentUser.getId());
        return saved;
    }
}
