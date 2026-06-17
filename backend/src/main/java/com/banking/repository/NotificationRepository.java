package com.banking.repository;

import com.banking.entity.Notification;
import com.banking.enums.TypeNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    /**
     * Notifications pour un CLIENT spécifique (par son userId)
     */
    @Query("SELECT n FROM Notification n " +
           "WHERE n.typeNotification = 'CLIENT' AND n.destinataire.id = :userId " +
           "ORDER BY n.dateCreation DESC")
    List<Notification> findForClient(@Param("userId") Long userId);

    /**
     * Notifications pour les AGENTS (destinataire null = broadcast, ou ciblé sur cet agent)
     */
    @Query("SELECT n FROM Notification n " +
           "WHERE n.typeNotification = 'AGENT' AND (n.destinataire IS NULL OR n.destinataire.id = :userId) " +
           "ORDER BY n.dateCreation DESC")
    List<Notification> findForAgent(@Param("userId") Long userId);

    /**
     * Notifications ADMIN (journal global)
     */
    @Query("SELECT n FROM Notification n " +
           "WHERE n.typeNotification = 'ADMIN' " +
           "ORDER BY n.dateCreation DESC")
    List<Notification> findForAdmin();

    /**
     * Compter les non-lues pour un CLIENT
     */
    @Query("SELECT COUNT(n) FROM Notification n " +
           "WHERE n.typeNotification = 'CLIENT' AND n.destinataire.id = :userId AND n.lu = false")
    long countUnreadForClient(@Param("userId") Long userId);

    /**
     * Compter les non-lues AGENT (broadcast non lues)
     * Note: on ne peut pas tracker le "lu par chaque agent" sans table intermédiaire,
     * donc on compte simplement celles non lues sans destinataire précis
     */
    @Query("SELECT COUNT(n) FROM Notification n " +
           "WHERE n.typeNotification = 'AGENT' AND (n.destinataire IS NULL OR n.destinataire.id = :userId) AND n.lu = false")
    long countUnreadForAgent(@Param("userId") Long userId);

    /**
     * Compter les non-lues ADMIN
     */
    @Query("SELECT COUNT(n) FROM Notification n " +
           "WHERE n.typeNotification = 'ADMIN' AND n.lu = false")
    long countUnreadForAdmin();

    /**
     * Marquer toutes comme lues pour un CLIENT
     */
    @Modifying
    @Query("UPDATE Notification n SET n.lu = true " +
           "WHERE n.typeNotification = 'CLIENT' AND n.destinataire.id = :userId")
    void markAllReadForClient(@Param("userId") Long userId);

    /**
     * Marquer toutes comme lues AGENT
     */
    @Modifying
    @Query("UPDATE Notification n SET n.lu = true " +
           "WHERE n.typeNotification = 'AGENT'")
    void markAllReadForAgent();

    /**
     * Marquer toutes comme lues ADMIN
     */
    @Modifying
    @Query("UPDATE Notification n SET n.lu = true " +
           "WHERE n.typeNotification = 'ADMIN'")
    void markAllReadForAdmin();
}
