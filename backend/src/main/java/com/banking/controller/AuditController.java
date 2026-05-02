package com.banking.controller;

import com.banking.dto.JournalAuditDTO;
import com.banking.entity.JournalAudit;
import com.banking.service.JournalAuditService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/audit")
@RequiredArgsConstructor
public class AuditController {

    private final JournalAuditService journalAuditService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<Map<String, Object>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Page<JournalAudit> pageResult = journalAuditService.getAll(page, size);

        List<JournalAuditDTO> audits = pageResult.getContent().stream()
                .map(this::toDTO)
                .toList();

        Map<String, Object> response = new HashMap<>();
        response.put("content", audits);
        response.put("totalPages", pageResult.getTotalPages());
        response.put("totalElements", pageResult.getTotalElements());
        response.put("currentPage", page);

        return ResponseEntity.ok(response);
    }

    private JournalAuditDTO toDTO(JournalAudit audit) {
        JournalAuditDTO dto = new JournalAuditDTO();
        dto.setId(audit.getId());
        dto.setAction(audit.getAction());
        dto.setDetails(audit.getDetails());
        dto.setDateAction(audit.getDateAction().toString());
        dto.setUtilisateurNom(audit.getUtilisateur() != null ?
                audit.getUtilisateur().getNomComplet() : null);
        dto.setIpAddress(audit.getIpAddress());
        return dto;
    }
}
