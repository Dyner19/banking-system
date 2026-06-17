package com.banking.entity;

import com.banking.enums.StatutDemandeTransaction;
import com.banking.enums.TypeTransaction;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "demandes_transactions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DemandeTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "type_transaction", nullable = false)
    private TypeTransaction typeTransaction;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal montant;

    @Column(length = 500)
    private String description;

    @Column(name = "motif_refus", length = 500)
    private String motifRefus;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "VARCHAR(20)")
    private StatutDemandeTransaction statut = StatutDemandeTransaction.SOUMISE;

    @Builder.Default
    @Column(name = "date_creation", nullable = false, updatable = false)
    private LocalDateTime dateCreation = LocalDateTime.now();

    @Column(name = "date_mise_a_jour")
    private LocalDateTime dateMiseAJour;

    // Le client qui soumet la demande
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id", nullable = false)
    @JsonIgnore
    private Client client;

    // Compte source (obligatoire)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "compte_source_id")
    @JsonIgnore
    private Compte compteSource;

    // Compte destination (pour les virements)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "compte_destination_id")
    @JsonIgnore
    private Compte compteDestination;

    // L'agent/admin qui traite la demande
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "traite_par")
    @JsonIgnore
    private User traitePar;

    // Lien vers la transaction réelle créée lors de la validation (nullable avant validation)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "transaction_id")
    @JsonIgnore
    private Transaction transactionResultante;
}
