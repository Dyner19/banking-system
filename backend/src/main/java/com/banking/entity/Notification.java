package com.banking.entity;

import com.banking.enums.TypeNotification;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String titre;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    /**
     * CLIENT = notification destinée à un client spécifique
     * AGENT  = notification destinée à tous les agents (destinataire = null)
     * ADMIN  = journal global pour l'admin
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "type_notification", nullable = false, columnDefinition = "VARCHAR(20)")
    private TypeNotification typeNotification;

    /**
     * Destinataire précis (nullable).
     * - Pour CLIENT : l'User associé au client
     * - Pour AGENT  : null (visible par tous les agents) ou un agent spécifique
     * - Pour ADMIN  : null (visible par tous les admins)
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "destinataire_id")
    @JsonIgnore
    private User destinataire;

    @Builder.Default
    @Column(name = "lu", nullable = false, columnDefinition = "TINYINT(1) DEFAULT 0")
    private Boolean lu = false;

    @Builder.Default
    @Column(name = "date_creation", nullable = false, updatable = false)
    private LocalDateTime dateCreation = LocalDateTime.now();

    /**
     * Référence à l'entité concernée, ex: "DEMANDE:42" ou "CLIENT:7"
     */
    @Column(name = "lien_entite", length = 100)
    private String lienEntite;
}
