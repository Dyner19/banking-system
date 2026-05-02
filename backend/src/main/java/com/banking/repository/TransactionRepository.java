package com.banking.repository;

import com.banking.entity.Transaction;
import com.banking.enums.TypeTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    @Query("SELECT t FROM Transaction t LEFT JOIN FETCH t.compteSource LEFT JOIN FETCH t.compteDestination LEFT JOIN FETCH t.effectuePar WHERE t.compteSource.numCompte = :numCompte OR t.compteDestination.numCompte = :numCompte ORDER BY t.dateTransaction DESC")
    List<Transaction> findByCompte(@Param("numCompte") String numCompte);

    @Query("SELECT t FROM Transaction t LEFT JOIN FETCH t.compteSource LEFT JOIN FETCH t.compteDestination LEFT JOIN FETCH t.effectuePar ORDER BY t.dateTransaction DESC")
    List<Transaction> findAllWithRelationsOrderByDateTransactionDesc();

    long countByDateTransactionAfter(LocalDateTime date);

    @Query("SELECT COALESCE(SUM(t.montant), 0) FROM Transaction t WHERE t.typeTransaction = :type AND t.dateTransaction > :date")
    BigDecimal sumMontantByTypeAndDateAfter(@Param("type") TypeTransaction type, @Param("date") LocalDateTime date);
}
