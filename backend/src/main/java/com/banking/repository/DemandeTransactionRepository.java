package com.banking.repository;

import com.banking.entity.DemandeTransaction;
import com.banking.enums.StatutDemandeTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DemandeTransactionRepository extends JpaRepository<DemandeTransaction, Long> {

    /**
     * Toutes les demandes d'un client donné (par son ID client), triées par date décroissante
     */
    @Query("SELECT d FROM DemandeTransaction d " +
           "LEFT JOIN FETCH d.compteSource " +
           "LEFT JOIN FETCH d.compteDestination " +
           "LEFT JOIN FETCH d.traitePar " +
           "WHERE d.client.id = :clientId " +
           "ORDER BY d.dateCreation DESC")
    List<DemandeTransaction> findByClientId(@Param("clientId") Long clientId);

    /**
     * Toutes les demandes avec relations (pour la vue agent/admin)
     */
    @Query("SELECT d FROM DemandeTransaction d " +
           "LEFT JOIN FETCH d.client " +
           "LEFT JOIN FETCH d.compteSource " +
           "LEFT JOIN FETCH d.compteDestination " +
           "LEFT JOIN FETCH d.traitePar " +
           "ORDER BY d.dateCreation DESC")
    List<DemandeTransaction> findAllWithRelations();

    /**
     * Demandes filtrées par statut
     */
    @Query("SELECT d FROM DemandeTransaction d " +
           "LEFT JOIN FETCH d.client " +
           "LEFT JOIN FETCH d.compteSource " +
           "WHERE d.statut = :statut " +
           "ORDER BY d.dateCreation DESC")
    List<DemandeTransaction> findByStatut(@Param("statut") StatutDemandeTransaction statut);

    /**
     * Trouver une demande avec toutes ses relations (pour la validation/refus)
     */
    @Query("SELECT d FROM DemandeTransaction d " +
           "LEFT JOIN FETCH d.client c " +
           "LEFT JOIN FETCH c.userAccount " +
           "LEFT JOIN FETCH d.compteSource " +
           "LEFT JOIN FETCH d.compteDestination " +
           "WHERE d.id = :id")
    Optional<DemandeTransaction> findByIdWithRelations(@Param("id") Long id);

    /**
     * Compter les demandes soumises en attente (pour les agents)
     */
    long countByStatut(StatutDemandeTransaction statut);
}
