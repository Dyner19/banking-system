package com.banking.service;

import com.banking.dto.DashboardDTO;
import com.banking.enums.StatutClient;
import com.banking.enums.StatutCompte;
import com.banking.enums.TypeTransaction;
import com.banking.repository.ClientRepository;
import com.banking.repository.CompteRepository;
import com.banking.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ClientRepository clientRepository;
    private final CompteRepository compteRepository;
    private final TransactionRepository transactionRepository;

    @Transactional(readOnly = true)
    public DashboardDTO getStats() {
        LocalDateTime debutJournee = LocalDate.now().atStartOfDay();

        DashboardDTO dto = new DashboardDTO();
        dto.setTotalClients(clientRepository.count());
        dto.setClientsActifs(clientRepository.countByStatut(StatutClient.ACTIF));
        dto.setTotalComptes(compteRepository.count());
        dto.setComptesActifs(compteRepository.countByStatut(StatutCompte.ACTIF));
        dto.setTotalSoldes(compteRepository.sumSoldesActifs());
        dto.setTotalTransactions(transactionRepository.count());
        dto.setTransactionsAujourdhui(transactionRepository.countByDateTransactionAfter(debutJournee));
        dto.setMontantDepotsAujourdhui(
                transactionRepository.sumMontantByTypeAndDateAfter(TypeTransaction.DEPOT, debutJournee));
        dto.setMontantRetraitsAujourdhui(
                transactionRepository.sumMontantByTypeAndDateAfter(TypeTransaction.RETRAIT, debutJournee));

        return dto;
    }
}
