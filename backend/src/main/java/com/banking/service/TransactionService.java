package com.banking.service;

import com.banking.dto.TransactionDTO;
import com.banking.entity.Compte;
import com.banking.entity.Transaction;
import com.banking.entity.User;
import com.banking.enums.StatutCompte;
import com.banking.enums.TypeTransaction;
import com.banking.repository.CompteRepository;
import com.banking.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final CompteRepository compteRepository;
    private final CompteService compteService;
    private final JournalAuditService auditService;

    @Transactional(readOnly = true)
    public List<Transaction> getAll() {
        return transactionRepository.findAllWithRelationsOrderByDateTransactionDesc();
    }

    @Transactional(readOnly = true)
    public List<Transaction> getByCompte(String numCompte) {
        return transactionRepository.findByCompte(numCompte);
    }

    @Transactional
    public Transaction depot(TransactionDTO dto, User currentUser) {
        Compte compte = compteService.getByNumCompte(dto.getCompteSource());
        validateCompteActif(compte);

        compte.setSolde(compte.getSolde().add(dto.getMontant()));
        compteRepository.save(compte);

        Transaction transaction = Transaction.builder()
                .typeTransaction(TypeTransaction.DEPOT)
                .montant(dto.getMontant())
                .description(dto.getDescription() != null ? dto.getDescription() : "Dépôt en espèces")
                .compteSource(compte)
                .effectuePar(currentUser)
                .build();

        Transaction saved = transactionRepository.save(transaction);
        auditService.log("DEPOT",
                "Dépôt de " + dto.getMontant() + " MAD sur le compte " + dto.getCompteSource(),
                currentUser.getId());
        return saved;
    }

    @Transactional
    public Transaction retrait(TransactionDTO dto, User currentUser) {
        Compte compte = compteService.getByNumCompte(dto.getCompteSource());
        validateCompteActif(compte);

        if (compte.getSolde().compareTo(dto.getMontant()) < 0) {
            throw new RuntimeException("Solde insuffisant. Solde actuel : " + compte.getSolde() + " MAD");
        }

        compte.setSolde(compte.getSolde().subtract(dto.getMontant()));
        compteRepository.save(compte);

        Transaction transaction = Transaction.builder()
                .typeTransaction(TypeTransaction.RETRAIT)
                .montant(dto.getMontant())
                .description(dto.getDescription() != null ? dto.getDescription() : "Retrait en espèces")
                .compteSource(compte)
                .effectuePar(currentUser)
                .build();

        Transaction saved = transactionRepository.save(transaction);
        auditService.log("RETRAIT",
                "Retrait de " + dto.getMontant() + " MAD du compte " + dto.getCompteSource(),
                currentUser.getId());
        return saved;
    }

    @Transactional
    public Transaction virement(TransactionDTO dto, User currentUser) {
        if (dto.getCompteSource().equals(dto.getCompteDestination())) {
            throw new RuntimeException("Le compte source et destination ne peuvent pas être identiques");
        }

        Compte source = compteService.getByNumCompte(dto.getCompteSource());
        Compte destination = compteService.getByNumCompte(dto.getCompteDestination());

        validateCompteActif(source);
        validateCompteActif(destination);

        if (source.getSolde().compareTo(dto.getMontant()) < 0) {
            throw new RuntimeException("Solde insuffisant. Solde actuel : " + source.getSolde() + " MAD");
        }

        source.setSolde(source.getSolde().subtract(dto.getMontant()));
        destination.setSolde(destination.getSolde().add(dto.getMontant()));

        compteRepository.save(source);
        compteRepository.save(destination);

        Transaction transaction = Transaction.builder()
                .typeTransaction(TypeTransaction.VIREMENT)
                .montant(dto.getMontant())
                .description(dto.getDescription() != null ? dto.getDescription() :
                        "Virement de " + dto.getCompteSource() + " vers " + dto.getCompteDestination())
                .compteSource(source)
                .compteDestination(destination)
                .effectuePar(currentUser)
                .build();

        Transaction saved = transactionRepository.save(transaction);
        auditService.log("VIREMENT",
                "Virement de " + dto.getMontant() + " MAD de " + dto.getCompteSource() + " vers " + dto.getCompteDestination(),
                currentUser.getId());
        return saved;
    }

    private void validateCompteActif(Compte compte) {
        if (compte.getStatut() != StatutCompte.ACTIF) {
            throw new RuntimeException("Le compte " + compte.getNumCompte() + " n'est pas actif (Statut: " + compte.getStatut() + ")");
        }
    }
}
