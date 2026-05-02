package com.banking.controller;

import com.banking.dto.TransactionDTO;
import com.banking.entity.Transaction;
import com.banking.entity.User;
import com.banking.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE')")
    public ResponseEntity<List<TransactionDTO>> getAll() {
        List<TransactionDTO> transactions = transactionService.getAll().stream()
                .map(this::toDTO)
                .toList();
        return ResponseEntity.ok(transactions);
    }

    @GetMapping("/compte/{numCompte}")
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE')")
    public ResponseEntity<List<TransactionDTO>> getByCompte(@PathVariable String numCompte) {
        List<TransactionDTO> transactions = transactionService.getByCompte(numCompte).stream()
                .map(this::toDTO)
                .toList();
        return ResponseEntity.ok(transactions);
    }

    @PostMapping("/depot")
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE')")
    public ResponseEntity<TransactionDTO> depot(
            @Valid @RequestBody TransactionDTO dto,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(toDTO(transactionService.depot(dto, currentUser)));
    }

    @PostMapping("/retrait")
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE')")
    public ResponseEntity<TransactionDTO> retrait(
            @Valid @RequestBody TransactionDTO dto,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(toDTO(transactionService.retrait(dto, currentUser)));
    }

    @PostMapping("/virement")
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE')")
    public ResponseEntity<TransactionDTO> virement(
            @Valid @RequestBody TransactionDTO dto,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(toDTO(transactionService.virement(dto, currentUser)));
    }

    private TransactionDTO toDTO(Transaction transaction) {
        TransactionDTO dto = new TransactionDTO();
        dto.setId(transaction.getId());
        dto.setTypeTransaction(transaction.getTypeTransaction().name());
        dto.setMontant(transaction.getMontant());
        dto.setDateTransaction(transaction.getDateTransaction().toString());
        dto.setDescription(transaction.getDescription());
        dto.setCompteSource(transaction.getCompteSource() != null ?
                transaction.getCompteSource().getNumCompte() : null);
        dto.setCompteDestination(transaction.getCompteDestination() != null ?
                transaction.getCompteDestination().getNumCompte() : null);
        dto.setEffectueParNom(transaction.getEffectuePar() != null ?
                transaction.getEffectuePar().getNomComplet() : null);
        return dto;
    }
}
