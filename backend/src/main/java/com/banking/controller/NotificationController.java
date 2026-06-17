package com.banking.controller;

import com.banking.dto.NotificationDTO;
import com.banking.entity.Notification;
import com.banking.entity.User;
import com.banking.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    /**
     * Retourne les notifications de l'utilisateur connecté (selon son rôle)
     */
    @GetMapping
    public ResponseEntity<List<NotificationDTO>> getMesNotifications(
            @AuthenticationPrincipal User currentUser) {
        List<NotificationDTO> notifications = notificationService.getMesNotifications(currentUser)
                .stream().map(this::toDTO).toList();
        return ResponseEntity.ok(notifications);
    }

    /**
     * Retourne le nombre de notifications non lues (pour le badge)
     */
    @GetMapping("/count")
    public ResponseEntity<Map<String, Long>> countNonLues(
            @AuthenticationPrincipal User currentUser) {
        long count = notificationService.countNonLues(currentUser);
        return ResponseEntity.ok(Map.of("count", count));
    }

    /**
     * Marquer une notification comme lue
     */
    @PutMapping("/{id}/lire")
    public ResponseEntity<Void> marquerLue(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        notificationService.marquerLue(id, currentUser);
        return ResponseEntity.ok().build();
    }

    /**
     * Marquer toutes les notifications comme lues
     */
    @PutMapping("/lire-tout")
    public ResponseEntity<Void> marquerToutLu(
            @AuthenticationPrincipal User currentUser) {
        notificationService.marquerToutLu(currentUser);
        return ResponseEntity.ok().build();
    }

    private NotificationDTO toDTO(Notification n) {
        NotificationDTO dto = new NotificationDTO();
        dto.setId(n.getId());
        dto.setTitre(n.getTitre());
        dto.setMessage(n.getMessage());
        dto.setTypeNotification(n.getTypeNotification().name());
        dto.setLu(n.getLu());
        dto.setDateCreation(n.getDateCreation().toString());
        dto.setLienEntite(n.getLienEntite());
        return dto;
    }
}
