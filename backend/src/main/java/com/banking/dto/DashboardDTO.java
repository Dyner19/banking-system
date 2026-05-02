package com.banking.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class DashboardDTO {
    private long totalClients;
    private long clientsActifs;
    private long totalComptes;
    private long comptesActifs;
    private BigDecimal totalSoldes;
    private long totalTransactions;
    private long transactionsAujourdhui;
    private BigDecimal montantDepotsAujourdhui;
    private BigDecimal montantRetraitsAujourdhui;
}
