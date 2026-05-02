package com.banking.service;

import com.banking.entity.JournalAudit;
import com.banking.entity.User;
import com.banking.repository.JournalAuditRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class JournalAuditService {

    private final JournalAuditRepository journalAuditRepository;

    @Transactional
    public void log(String action, String details, User utilisateur) {
        JournalAudit audit = JournalAudit.builder()
                .action(action)
                .details(details)
                .utilisateur(utilisateur)
                .build();
        journalAuditRepository.save(audit);
    }

    @Transactional(readOnly = true)
    public Page<JournalAudit> getAll(int page, int size) {
        return journalAuditRepository.findAllByOrderByDateActionDesc(
                PageRequest.of(page, size));
    }
}
