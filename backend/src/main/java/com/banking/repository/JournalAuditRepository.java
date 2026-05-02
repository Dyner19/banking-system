package com.banking.repository;

import com.banking.entity.JournalAudit;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface JournalAuditRepository extends JpaRepository<JournalAudit, Long> {
    @org.springframework.data.jpa.repository.EntityGraph(attributePaths = {"utilisateur"})
    Page<JournalAudit> findAllByOrderByDateActionDesc(Pageable pageable);
}
