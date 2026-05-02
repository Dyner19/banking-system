package com.banking.dto;

import lombok.Data;

@Data
public class JournalAuditDTO {
    private Long id;
    private String action;
    private String details;
    private String dateAction;
    private String utilisateurNom;
    private String ipAddress;
}
