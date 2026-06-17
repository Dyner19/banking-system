package com.banking.repository;

import com.banking.entity.Client;
import com.banking.enums.StatutClient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClientRepository extends JpaRepository<Client, Long> {
    Optional<Client> findByCin(String cin);
    boolean existsByCin(String cin);
    boolean existsByClientCode(String clientCode);
    Optional<Client> findByUserAccountId(Long userId);
    List<Client> findByStatut(StatutClient statut);
    long countByStatut(StatutClient statut);

    @Query("SELECT DISTINCT c FROM Client c LEFT JOIN FETCH c.creePar LEFT JOIN FETCH c.userAccount LEFT JOIN FETCH c.comptes")
    List<Client> findAllWithRelations();

    @Query("SELECT c FROM Client c LEFT JOIN FETCH c.creePar LEFT JOIN FETCH c.userAccount LEFT JOIN FETCH c.comptes WHERE c.id = :id")
    Optional<Client> findByIdWithRelations(@Param("id") Long id);

    @Query("SELECT DISTINCT c FROM Client c LEFT JOIN FETCH c.creePar LEFT JOIN FETCH c.userAccount LEFT JOIN FETCH c.comptes WHERE LOWER(c.nom) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(c.prenom) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(c.cin) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Client> search(@Param("query") String query);
}
