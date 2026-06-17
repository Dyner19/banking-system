package com.banking.service;

import com.banking.entity.Notification;
import com.banking.entity.User;
import com.banking.enums.Role;
import com.banking.enums.TypeNotification;
import com.banking.repository.NotificationRepository;
import com.banking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    // ─────────────────────────────────────────────────
    //  Création de notifications
    // ─────────────────────────────────────────────────

    /**
     * Notifie un CLIENT spécifique (via son User)
     */
    @Transactional
    public void notifierClient(Long clientUserId, String titre, String message, String lienEntite) {
        User destinataire = userRepository.findById(clientUserId).orElse(null);
        if (destinataire == null) {
            log.warn("Impossible de notifier le client userId={} : introuvable", clientUserId);
            return;
        }
        Notification notif = Notification.builder()
                .titre(titre)
                .message(message)
                .typeNotification(TypeNotification.CLIENT)
                .destinataire(destinataire)
                .lienEntite(lienEntite)
                .build();
        notificationRepository.save(notif);
        log.info("Notification CLIENT créée pour userId={} : {}", clientUserId, titre);
    }

    /**
     * Notifie tous les agents bancaires (notification broadcast)
     */
    @Transactional
    public void notifierTousAgents(String titre, String message, String lienEntite) {
        Notification notif = Notification.builder()
                .titre(titre)
                .message(message)
                .typeNotification(TypeNotification.AGENT)
                .destinataire(null) // null = broadcast pour tous les agents
                .lienEntite(lienEntite)
                .build();
        notificationRepository.save(notif);
        log.info("Notification AGENT broadcast créée : {}", titre);
    }

    /**
     * Crée une entrée dans le journal de notifications ADMIN
     */
    @Transactional
    public void notifierAdmin(String titre, String message, String lienEntite) {
        Notification notif = Notification.builder()
                .titre(titre)
                .message(message)
                .typeNotification(TypeNotification.ADMIN)
                .destinataire(null) // null = visible par tous les admins
                .lienEntite(lienEntite)
                .build();
        notificationRepository.save(notif);
        log.info("Notification ADMIN créée : {}", titre);
    }

    // ─────────────────────────────────────────────────
    //  Consultation des notifications selon le rôle
    // ─────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<Notification> getMesNotifications(User user) {
        return switch (user.getRole()) {
            case CLIENT -> notificationRepository.findForClient(user.getId());
            case AGENT_BANCAIRE -> notificationRepository.findForAgent(user.getId());
            case ADMIN, CHEF_AGENCE -> notificationRepository.findForAdmin();
        };
    }

    @Transactional(readOnly = true)
    public long countNonLues(User user) {
        return switch (user.getRole()) {
            case CLIENT -> notificationRepository.countUnreadForClient(user.getId());
            case AGENT_BANCAIRE -> notificationRepository.countUnreadForAgent(user.getId());
            case ADMIN, CHEF_AGENCE -> notificationRepository.countUnreadForAdmin();
        };
    }

    // ─────────────────────────────────────────────────
    //  Marquer comme lu
    // ─────────────────────────────────────────────────

    @Transactional
    public void marquerLue(Long notifId, User user) {
        Notification notif = notificationRepository.findById(notifId)
                .orElseThrow(() -> new RuntimeException("Notification introuvable : " + notifId));

        // Vérification que l'utilisateur a accès à cette notification
        if (notif.getDestinataire() != null && !notif.getDestinataire().getId().equals(user.getId())) {
            throw new RuntimeException("Accès refusé à cette notification");
        }
        notif.setLu(true);
        notificationRepository.save(notif);
    }

    @Transactional
    public void marquerToutLu(User user) {
        switch (user.getRole()) {
            case CLIENT -> notificationRepository.markAllReadForClient(user.getId());
            case AGENT_BANCAIRE -> notificationRepository.markAllReadForAgent();
            case ADMIN, CHEF_AGENCE -> notificationRepository.markAllReadForAdmin();
        }
    }
}
