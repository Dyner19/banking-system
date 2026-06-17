package com.banking.controller;

import com.banking.dto.DemandeTransactionDTO;
import com.banking.entity.User;
import com.banking.service.DemandeTransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/demandes")
@RequiredArgsConstructor
public class DemandeTransactionController {

    private final DemandeTransactionService demandeService;

    /**
     * CLIENT — soumettre une nouvelle demande de transaction
     */
    @PostMapping
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<DemandeTransactionDTO> soumettre(
            @Valid @RequestBody DemandeTransactionDTO dto,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(demandeService.soumettreDemande(dto, currentUser));
    }

    /**
     * CLIENT — voir ses propres demandes
     */
    @GetMapping("/mes-demandes")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<List<DemandeTransactionDTO>> mesDemandes(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(demandeService.getMesDemandes(currentUser));
    }

    /**
     * AGENT / ADMIN / CHEF_AGENCE — voir toutes les demandes
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('AGENT_BANCAIRE', 'ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<List<DemandeTransactionDTO>> getAllDemandes() {
        return ResponseEntity.ok(demandeService.getAllDemandes());
    }

    /**
     * AGENT / CHEF_AGENCE — valider une demande (exécute la transaction)
     */
    @PutMapping("/{id}/valider")
    @PreAuthorize("hasAnyRole('AGENT_BANCAIRE', 'CHEF_AGENCE')")
    public ResponseEntity<DemandeTransactionDTO> valider(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(demandeService.validerDemande(id, currentUser));
    }

    /**
     * AGENT / CHEF_AGENCE — refuser une demande avec motif
     */
    @PutMapping("/{id}/refuser")
    @PreAuthorize("hasAnyRole('AGENT_BANCAIRE', 'CHEF_AGENCE')")
    public ResponseEntity<DemandeTransactionDTO> refuser(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body,
            @AuthenticationPrincipal User currentUser) {
        String motif = body != null ? body.get("motifRefus") : null;
        return ResponseEntity.ok(demandeService.refuserDemande(id, motif, currentUser));
    }
}
