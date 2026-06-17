package com.banking.service;

import com.banking.dto.CompteDTO;
import com.banking.entity.Client;
import com.banking.entity.Compte;
import com.banking.entity.User;
import com.banking.enums.StatutCompte;
import com.banking.enums.TypeCompte;
import com.banking.repository.CompteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CompteService {

    private final CompteRepository compteRepository;
    private final ClientService clientService;
    private final JournalAuditService auditService;
    private final com.banking.repository.TransactionRepository transactionRepository;
    private final com.banking.repository.ClientRepository clientRepository;

    @Transactional(readOnly = true)
    public List<Compte> getAll() {
        return compteRepository.findAllWithRelations();
    }

    @Transactional(readOnly = true)
    public Compte getByNumCompte(String numCompte) {
        return compteRepository.findByNumCompteWithRelations(numCompte)
                .orElseThrow(() -> new RuntimeException("Compte non trouvé : " + numCompte));
    }

    @Transactional(readOnly = true)
    public List<Compte> getByClientId(Long clientId) {
        return compteRepository.findByClientIdWithRelations(clientId);
    }

    /**
     * Retourne les comptes du CLIENT connecté uniquement
     */
    @Transactional(readOnly = true)
    public List<Compte> getMesComptes(User clientUser) {
        com.banking.entity.Client client = clientRepository.findByUserAccountId(clientUser.getId())
                .orElseThrow(() -> new RuntimeException("Profil client introuvable pour cet utilisateur"));
        return compteRepository.findByClientIdWithRelations(client.getId());
    }

    @Transactional
    public Compte ouvrir(CompteDTO dto, User currentUser) {
        Client client = clientService.getById(dto.getClientId());

        String numCompte = "CPT" + System.currentTimeMillis();

        Compte compte = Compte.builder()
                .numCompte(numCompte)
                .typeCompte(TypeCompte.valueOf(dto.getTypeCompte()))
                .solde(BigDecimal.ZERO)
                .statut(StatutCompte.ACTIF)
                .client(client)
                .creePar(currentUser)
                .build();

        compteRepository.save(compte);
        auditService.log("OUVERTURE_COMPTE",
                "Compte " + numCompte + " ouvert pour " + client.getNom() + " " + client.getPrenom() + " (Type: " + dto.getTypeCompte() + ")",
                currentUser.getId());
        return compteRepository.findByNumCompteWithRelations(numCompte)
                .orElseThrow(() -> new RuntimeException("Erreur lors de la récupération du compte"));
    }

    @Transactional
    public Compte changeStatut(String numCompte, StatutCompte statut, User currentUser) {
        Compte compte = getByNumCompte(numCompte);
        StatutCompte ancien = compte.getStatut();
        compte.setStatut(statut);

        Compte saved = compteRepository.save(compte);
        auditService.log("CHANGEMENT_STATUT_COMPTE",
                "Compte " + numCompte + " : " + ancien + " → " + statut,
                currentUser.getId());
        return saved;
    }

    @Transactional
    public void supprimer(String numCompte, User currentUser) {
        Compte compte = getByNumCompte(numCompte);
        // On supprime d'abord les transactions liées pour éviter l'erreur de clé étrangère
        List<com.banking.entity.Transaction> transactions = transactionRepository.findByCompte(numCompte);
        transactionRepository.deleteAll(transactions);
        
        compteRepository.delete(compte);
        auditService.log("SUPPRESSION_COMPTE", "Compte " + numCompte + " supprimé", currentUser.getId());
    }
}
