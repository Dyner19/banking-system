package com.banking.service;

import com.banking.dto.DemandeTransactionDTO;
import com.banking.entity.*;
import com.banking.enums.Role;
import com.banking.enums.StatutDemandeTransaction;
import com.banking.enums.TypeTransaction;
import com.banking.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class DemandeTransactionService {

    private final DemandeTransactionRepository demandeRepository;
    private final ClientRepository clientRepository;
    private final CompteRepository compteRepository;
    private final TransactionRepository transactionRepository;
    private final NotificationService notificationService;
    private final JournalAuditService auditService;
    private final CompteService compteService;

    // ─────────────────────────────────────────────────
    //  Vue CLIENT
    // ─────────────────────────────────────────────────

    /**
     * Soumet une nouvelle demande de transaction par le client connecté.
     */
    @Transactional
    public DemandeTransactionDTO soumettreDemande(DemandeTransactionDTO dto, User clientUser) {
        // Retrouver le profil Client à partir du User connecté
        Client client = clientRepository.findByUserAccountId(clientUser.getId())
                .orElseThrow(() -> new RuntimeException("Profil client introuvable pour cet utilisateur"));

        // Vérifier le compte source appartient au client
        Compte compteSource = compteRepository.findById(dto.getCompteSource())
                .orElseThrow(() -> new RuntimeException("Compte source introuvable : " + dto.getCompteSource()));

        if (!compteSource.getClient().getId().equals(client.getId())) {
            throw new RuntimeException("Ce compte ne vous appartient pas");
        }

        // Compte destination (virement seulement)
        Compte compteDestination = null;
        if (TypeTransaction.VIREMENT.name().equals(dto.getTypeTransaction())) {
            if (dto.getCompteDestination() == null || dto.getCompteDestination().isBlank()) {
                throw new RuntimeException("Un compte destination est requis pour un virement");
            }
            compteDestination = compteRepository.findById(dto.getCompteDestination())
                    .orElseThrow(() -> new RuntimeException("Compte destination introuvable : " + dto.getCompteDestination()));
        }

        DemandeTransaction demande = DemandeTransaction.builder()
                .typeTransaction(TypeTransaction.valueOf(dto.getTypeTransaction()))
                .montant(dto.getMontant())
                .description(dto.getDescription())
                .statut(StatutDemandeTransaction.SOUMISE)
                .client(client)
                .compteSource(compteSource)
                .compteDestination(compteDestination)
                .build();

        DemandeTransaction saved = demandeRepository.save(demande);

        // Notifier le client (confirmation de soumission)
        notificationService.notifierClient(
                clientUser.getId(),
                "Demande soumise avec succès",
                "Votre demande de " + dto.getTypeTransaction().toLowerCase()
                + " de " + dto.getMontant() + " MAD a été soumise et est en attente de traitement.",
                "DEMANDE:" + saved.getId());

        // Notifier tous les agents (broadcast)
        notificationService.notifierTousAgents(
                "Nouvelle demande de transaction",
                "Le client " + client.getNom() + " " + client.getPrenom()
                + " (" + client.getClientCode() + ") a soumis une demande de "
                + dto.getTypeTransaction().toLowerCase() + " de " + dto.getMontant() + " MAD.",
                "DEMANDE:" + saved.getId());

        // Log admin
        notificationService.notifierAdmin(
                "Demande soumise",
                "Nouvelle demande #" + saved.getId() + " de " + dto.getTypeTransaction()
                + " (" + dto.getMontant() + " MAD) par " + client.getNom() + " " + client.getPrenom(),
                "DEMANDE:" + saved.getId());

        log.info("Demande #{} soumise par client {} ({})", saved.getId(), client.getNom(), client.getClientCode());
        return toDTO(saved);
    }

    /**
     * Retourne les demandes du client connecté
     */
    @Transactional(readOnly = true)
    public List<DemandeTransactionDTO> getMesDemandes(User clientUser) {
        Client client = clientRepository.findByUserAccountId(clientUser.getId())
                .orElseThrow(() -> new RuntimeException("Profil client introuvable"));
        return demandeRepository.findByClientId(client.getId()).stream()
                .map(this::toDTO).toList();
    }

    // ─────────────────────────────────────────────────
    //  Vue AGENT / ADMIN
    // ─────────────────────────────────────────────────

    /**
     * Retourne toutes les demandes (pour agents et admin)
     */
    @Transactional(readOnly = true)
    public List<DemandeTransactionDTO> getAllDemandes() {
        return demandeRepository.findAllWithRelations().stream()
                .map(this::toDTO).toList();
    }

    /**
     * Valide une demande : change le statut en EN_COURS puis VALIDEE, exécute la transaction réelle.
     */
    @Transactional
    public DemandeTransactionDTO validerDemande(Long demandeId, User agent) {
        DemandeTransaction demande = demandeRepository.findByIdWithRelations(demandeId)
                .orElseThrow(() -> new RuntimeException("Demande introuvable : " + demandeId));

        if (demande.getStatut() != StatutDemandeTransaction.SOUMISE
                && demande.getStatut() != StatutDemandeTransaction.EN_COURS) {
            throw new RuntimeException("Cette demande ne peut plus être traitée (statut: " + demande.getStatut() + ")");
        }

        // Passer en EN_COURS
        demande.setStatut(StatutDemandeTransaction.EN_COURS);
        demandeRepository.save(demande);

        // Exécuter la transaction réelle
        Transaction transaction = executerTransaction(demande, agent);

        // Finaliser
        demande.setStatut(StatutDemandeTransaction.VALIDEE);
        demande.setTraitePar(agent);
        demande.setDateMiseAJour(LocalDateTime.now());
        demande.setTransactionResultante(transaction);
        DemandeTransaction saved = demandeRepository.save(demande);

        // Notifier le client
        Long clientUserId = demande.getClient().getUserAccount() != null
                ? demande.getClient().getUserAccount().getId() : null;
        if (clientUserId != null) {
            notificationService.notifierClient(
                    clientUserId,
                    "✅ Demande validée",
                    "Votre demande de " + demande.getTypeTransaction().name().toLowerCase()
                    + " de " + demande.getMontant() + " MAD a été validée par "
                    + agent.getNomComplet() + ".",
                    "DEMANDE:" + saved.getId());
        }

        // Log admin
        notificationService.notifierAdmin(
                "Demande validée",
                "Demande #" + saved.getId() + " (" + demande.getTypeTransaction() + " "
                + demande.getMontant() + " MAD) validée par " + agent.getNomComplet(),
                "DEMANDE:" + saved.getId());

        auditService.log("VALIDATION_DEMANDE",
                "Demande #" + saved.getId() + " validée — Transaction exécutée", agent.getId());

        log.info("Demande #{} validée par {}", saved.getId(), agent.getNomComplet());
        return toDTO(saved);
    }

    /**
     * Refuse une demande avec un motif.
     */
    @Transactional
    public DemandeTransactionDTO refuserDemande(Long demandeId, String motifRefus, User agent) {
        DemandeTransaction demande = demandeRepository.findByIdWithRelations(demandeId)
                .orElseThrow(() -> new RuntimeException("Demande introuvable : " + demandeId));

        if (demande.getStatut() == StatutDemandeTransaction.VALIDEE
                || demande.getStatut() == StatutDemandeTransaction.REFUSEE) {
            throw new RuntimeException("Cette demande a déjà été traitée (statut: " + demande.getStatut() + ")");
        }

        demande.setStatut(StatutDemandeTransaction.REFUSEE);
        demande.setTraitePar(agent);
        demande.setDateMiseAJour(LocalDateTime.now());
        demande.setMotifRefus(motifRefus != null ? motifRefus : "Motif non précisé");
        DemandeTransaction saved = demandeRepository.save(demande);

        // Notifier le client
        Long clientUserId = demande.getClient().getUserAccount() != null
                ? demande.getClient().getUserAccount().getId() : null;
        if (clientUserId != null) {
            notificationService.notifierClient(
                    clientUserId,
                    "❌ Demande refusée",
                    "Votre demande de " + demande.getTypeTransaction().name().toLowerCase()
                    + " de " + demande.getMontant() + " MAD a été refusée. Motif : "
                    + saved.getMotifRefus(),
                    "DEMANDE:" + saved.getId());
        }

        // Log admin
        notificationService.notifierAdmin(
                "Demande refusée",
                "Demande #" + saved.getId() + " refusée par " + agent.getNomComplet()
                + ". Motif : " + saved.getMotifRefus(),
                "DEMANDE:" + saved.getId());

        auditService.log("REFUS_DEMANDE",
                "Demande #" + saved.getId() + " refusée — Motif : " + saved.getMotifRefus(),
                agent.getId());

        log.info("Demande #{} refusée par {}", saved.getId(), agent.getNomComplet());
        return toDTO(saved);
    }

    // ─────────────────────────────────────────────────
    //  Exécution de la transaction réelle
    // ─────────────────────────────────────────────────

    private Transaction executerTransaction(DemandeTransaction demande, User agent) {
        Compte source = demande.getCompteSource();

        return switch (demande.getTypeTransaction()) {
            case DEPOT -> {
                source.setSolde(source.getSolde().add(demande.getMontant()));
                compteRepository.save(source);
                yield transactionRepository.save(Transaction.builder()
                        .typeTransaction(TypeTransaction.DEPOT)
                        .montant(demande.getMontant())
                        .description(demande.getDescription() != null ? demande.getDescription() : "Dépôt validé")
                        .compteSource(source)
                        .effectuePar(agent)
                        .build());
            }
            case RETRAIT -> {
                if (source.getSolde().compareTo(demande.getMontant()) < 0) {
                    throw new RuntimeException("Solde insuffisant pour le retrait");
                }
                source.setSolde(source.getSolde().subtract(demande.getMontant()));
                compteRepository.save(source);
                yield transactionRepository.save(Transaction.builder()
                        .typeTransaction(TypeTransaction.RETRAIT)
                        .montant(demande.getMontant())
                        .description(demande.getDescription() != null ? demande.getDescription() : "Retrait validé")
                        .compteSource(source)
                        .effectuePar(agent)
                        .build());
            }
            case VIREMENT -> {
                Compte destination = demande.getCompteDestination();
                if (source.getSolde().compareTo(demande.getMontant()) < 0) {
                    throw new RuntimeException("Solde insuffisant pour le virement");
                }
                source.setSolde(source.getSolde().subtract(demande.getMontant()));
                destination.setSolde(destination.getSolde().add(demande.getMontant()));
                compteRepository.save(source);
                compteRepository.save(destination);
                yield transactionRepository.save(Transaction.builder()
                        .typeTransaction(TypeTransaction.VIREMENT)
                        .montant(demande.getMontant())
                        .description(demande.getDescription() != null ? demande.getDescription() :
                                "Virement validé vers " + destination.getNumCompte())
                        .compteSource(source)
                        .compteDestination(destination)
                        .effectuePar(agent)
                        .build());
            }
        };
    }

    // ─────────────────────────────────────────────────
    //  Conversion DTO
    // ─────────────────────────────────────────────────

    public DemandeTransactionDTO toDTO(DemandeTransaction d) {
        DemandeTransactionDTO dto = new DemandeTransactionDTO();
        dto.setId(d.getId());
        dto.setTypeTransaction(d.getTypeTransaction().name());
        dto.setMontant(d.getMontant());
        dto.setDescription(d.getDescription());
        dto.setStatut(d.getStatut().name());
        dto.setDateCreation(d.getDateCreation().toString());
        dto.setDateMiseAJour(d.getDateMiseAJour() != null ? d.getDateMiseAJour().toString() : null);
        dto.setMotifRefus(d.getMotifRefus());
        if (d.getClient() != null) {
            dto.setClientNom(d.getClient().getNom() + " " + d.getClient().getPrenom());
            dto.setClientCode(d.getClient().getClientCode());
        }
        if (d.getTraitePar() != null) {
            dto.setTraitePar(d.getTraitePar().getNomComplet());
        }
        if (d.getCompteSource() != null) {
            dto.setCompteSource(d.getCompteSource().getNumCompte());
            dto.setCompteSourceNumero(d.getCompteSource().getNumCompte());
        }
        if (d.getCompteDestination() != null) {
            dto.setCompteDestination(d.getCompteDestination().getNumCompte());
            dto.setCompteDestinationNumero(d.getCompteDestination().getNumCompte());
        }
        return dto;
    }
}
