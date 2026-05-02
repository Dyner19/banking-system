package com.banking.controller;

import com.banking.dto.ClientDTO;
import com.banking.entity.Client;
import com.banking.entity.User;
import com.banking.enums.StatutClient;
import com.banking.service.ClientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clients")
@RequiredArgsConstructor
public class ClientController {

    private final ClientService clientService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE')")
    public ResponseEntity<List<ClientDTO>> getAll() {
        List<ClientDTO> clients = clientService.getAll().stream()
                .map(this::toDTO)
                .toList();
        return ResponseEntity.ok(clients);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE')")
    public ResponseEntity<ClientDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(toDTO(clientService.getById(id)));
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE')")
    public ResponseEntity<List<ClientDTO>> search(@RequestParam String q) {
        List<ClientDTO> clients = clientService.search(q).stream()
                .map(this::toDTO)
                .toList();
        return ResponseEntity.ok(clients);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE')")
    public ResponseEntity<ClientDTO> create(
            @Valid @RequestBody ClientDTO dto,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(toDTO(clientService.create(dto, currentUser)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE')")
    public ResponseEntity<ClientDTO> update(
            @PathVariable Long id,
            @Valid @RequestBody ClientDTO dto,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(toDTO(clientService.update(id, dto, currentUser)));
    }

    @PutMapping("/{id}/statut")
    @PreAuthorize("hasAnyRole('ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<ClientDTO> changeStatut(
            @PathVariable Long id,
            @RequestParam StatutClient statut,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(toDTO(clientService.changeStatut(id, statut, currentUser)));
    }

    private ClientDTO toDTO(Client client) {
        ClientDTO dto = new ClientDTO();
        dto.setId(client.getId());
        dto.setNom(client.getNom());
        dto.setPrenom(client.getPrenom());
        dto.setCin(client.getCin());
        dto.setTelephone(client.getTelephone());
        dto.setEmail(client.getEmail());
        dto.setAdresse(client.getAdresse());
        dto.setStatut(client.getStatut().name());
        dto.setDateCreation(client.getDateCreation().toString());
        dto.setCreeParNom(client.getCreePar() != null ? client.getCreePar().getNomComplet() : null);
        dto.setNombreComptes(client.getComptes() != null ? client.getComptes().size() : 0);
        return dto;
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> supprimer(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        clientService.supprimer(id, currentUser);
        return ResponseEntity.noContent().build();
    }
}
