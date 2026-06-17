package com.banking.controller;

import com.banking.dto.CompteDTO;
import com.banking.entity.Compte;
import com.banking.entity.User;
import com.banking.enums.StatutCompte;
import com.banking.service.CompteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/comptes")
@RequiredArgsConstructor
public class CompteController {

    private final CompteService compteService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE')")
    public ResponseEntity<List<CompteDTO>> getAll() {
        List<CompteDTO> comptes = compteService.getAll().stream()
                .map(this::toDTO)
                .toList();
        return ResponseEntity.ok(comptes);
    }

    /**
     * CLIENT — retourne uniquement ses propres comptes
     */
    @GetMapping("/mes-comptes")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<List<CompteDTO>> getMesComptes(
            @AuthenticationPrincipal User currentUser) {
        List<CompteDTO> comptes = compteService.getMesComptes(currentUser).stream()
                .map(this::toDTO)
                .toList();
        return ResponseEntity.ok(comptes);
    }

    @GetMapping("/{numCompte}")
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE')")
    public ResponseEntity<CompteDTO> getByNumCompte(@PathVariable String numCompte) {
        return ResponseEntity.ok(toDTO(compteService.getByNumCompte(numCompte)));
    }

    @GetMapping("/client/{clientId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE')")
    public ResponseEntity<List<CompteDTO>> getByClientId(@PathVariable Long clientId) {
        List<CompteDTO> comptes = compteService.getByClientId(clientId).stream()
                .map(this::toDTO)
                .toList();
        return ResponseEntity.ok(comptes);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE')")
    public ResponseEntity<CompteDTO> ouvrir(
            @Valid @RequestBody CompteDTO dto,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(toDTO(compteService.ouvrir(dto, currentUser)));
    }

    @PutMapping("/{numCompte}/statut")
    @PreAuthorize("hasAnyRole('ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<CompteDTO> changeStatut(
            @PathVariable String numCompte,
            @RequestParam StatutCompte statut,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(toDTO(compteService.changeStatut(numCompte, statut, currentUser)));
    }

    private CompteDTO toDTO(Compte compte) {
        CompteDTO dto = new CompteDTO();
        dto.setNumCompte(compte.getNumCompte());
        dto.setTypeCompte(compte.getTypeCompte().name());
        dto.setSolde(compte.getSolde());
        dto.setStatut(compte.getStatut().name());
        dto.setDateCreation(compte.getDateCreation().toString());
        dto.setClientId(compte.getClient().getId());
        dto.setClientNom(compte.getClient().getNom());
        dto.setClientPrenom(compte.getClient().getPrenom());
        dto.setCreeParNom(compte.getCreePar() != null ? compte.getCreePar().getNomComplet() : null);
        return dto;
    }

    @DeleteMapping("/{numCompte}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> supprimer(
            @PathVariable String numCompte,
            @AuthenticationPrincipal User currentUser) {
        compteService.supprimer(numCompte, currentUser);
        return ResponseEntity.noContent().build();
    }
}
