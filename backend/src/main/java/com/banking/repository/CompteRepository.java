package com.banking.repository;

import com.banking.entity.Compte;
import com.banking.enums.StatutCompte;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface CompteRepository extends JpaRepository<Compte, String> {
    List<Compte> findByClientId(Long clientId);
    List<Compte> findByStatut(StatutCompte statut);
    long countByStatut(StatutCompte statut);

    @Query("SELECT COALESCE(SUM(c.solde), 0) FROM Compte c WHERE c.statut = 'ACTIF'")
    BigDecimal sumSoldesActifs();

    @Query("SELECT c FROM Compte c LEFT JOIN FETCH c.client LEFT JOIN FETCH c.creePar")
    List<Compte> findAllWithRelations();

    @Query("SELECT c FROM Compte c LEFT JOIN FETCH c.client LEFT JOIN FETCH c.creePar WHERE c.numCompte = :numCompte")
    Optional<Compte> findByNumCompteWithRelations(@Param("numCompte") String numCompte);

    @Query("SELECT c FROM Compte c LEFT JOIN FETCH c.client LEFT JOIN FETCH c.creePar WHERE c.client.id = :clientId")
    List<Compte> findByClientIdWithRelations(@Param("clientId") Long clientId);
}
