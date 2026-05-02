-- ============================================
-- SYSTÈME BANCAIRE — Schéma MySQL 8
-- ============================================

CREATE DATABASE IF NOT EXISTS banking_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE banking_db;

-- ============================================
-- TABLE : users
-- ============================================
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    login VARCHAR(50) NOT NULL UNIQUE,
    mot_de_passe VARCHAR(255) NOT NULL,
    nom_complet VARCHAR(100) NOT NULL,
    role ENUM('ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE', 'CLIENT') NOT NULL,
    actif BOOLEAN NOT NULL DEFAULT TRUE,
    date_creation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_users_login (login),
    INDEX idx_users_role (role)
) ENGINE=InnoDB;

-- ============================================
-- TABLE : clients
-- ============================================
CREATE TABLE clients (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    cin VARCHAR(20) NOT NULL UNIQUE,
    telephone VARCHAR(20),
    email VARCHAR(100),
    adresse TEXT,
    statut ENUM('ACTIF', 'SUSPENDU', 'DESACTIVE') NOT NULL DEFAULT 'ACTIF',
    date_creation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    cree_par BIGINT,
    INDEX idx_clients_cin (cin),
    INDEX idx_clients_statut (statut),
    INDEX idx_clients_nom_prenom (nom, prenom),
    CONSTRAINT fk_clients_cree_par FOREIGN KEY (cree_par) REFERENCES users(id)
) ENGINE=InnoDB;

-- ============================================
-- TABLE : comptes
-- ============================================
CREATE TABLE comptes (
    num_compte VARCHAR(30) PRIMARY KEY,
    type_compte ENUM('COURANT', 'EPARGNE', 'PROFESSIONNEL') NOT NULL,
    solde DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    statut ENUM('ACTIF', 'BLOQUE', 'CLOTURE') NOT NULL DEFAULT 'ACTIF',
    date_creation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    client_id BIGINT NOT NULL,
    cree_par BIGINT,
    INDEX idx_comptes_client (client_id),
    INDEX idx_comptes_statut (statut),
    CONSTRAINT fk_comptes_client FOREIGN KEY (client_id) REFERENCES clients(id),
    CONSTRAINT fk_comptes_cree_par FOREIGN KEY (cree_par) REFERENCES users(id)
) ENGINE=InnoDB;

-- ============================================
-- TABLE : transactions
-- ============================================
CREATE TABLE transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    type_transaction ENUM('DEPOT', 'RETRAIT', 'VIREMENT') NOT NULL,
    montant DECIMAL(15,2) NOT NULL,
    date_transaction DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    description VARCHAR(255),
    compte_source VARCHAR(30),
    compte_destination VARCHAR(30),
    effectue_par BIGINT,
    INDEX idx_transactions_compte_source (compte_source),
    INDEX idx_transactions_compte_dest (compte_destination),
    INDEX idx_transactions_date (date_transaction),
    INDEX idx_transactions_type (type_transaction),
    CONSTRAINT fk_transactions_source FOREIGN KEY (compte_source) REFERENCES comptes(num_compte),
    CONSTRAINT fk_transactions_dest FOREIGN KEY (compte_destination) REFERENCES comptes(num_compte),
    CONSTRAINT fk_transactions_user FOREIGN KEY (effectue_par) REFERENCES users(id)
) ENGINE=InnoDB;

-- ============================================
-- TABLE : journal_audit
-- ============================================
CREATE TABLE journal_audit (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    action VARCHAR(100) NOT NULL,
    details TEXT,
    date_action DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    utilisateur_id BIGINT,
    ip_address VARCHAR(45),
    INDEX idx_audit_date (date_action),
    INDEX idx_audit_user (utilisateur_id),
    INDEX idx_audit_action (action),
    CONSTRAINT fk_audit_user FOREIGN KEY (utilisateur_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- ============================================
-- DONNÉES DE TEST
-- Mot de passe : "password" → BCrypt hash
-- ============================================
INSERT INTO users (login, mot_de_passe, nom_complet, role, actif) VALUES
('admin', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Administrateur Système', 'ADMIN', TRUE),
('agent1', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Ahmed Bennani', 'AGENT_BANCAIRE', TRUE),
('chef1', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Fatima Zahra El Alaoui', 'CHEF_AGENCE', TRUE);

-- Quelques clients de test
INSERT INTO clients (nom, prenom, cin, telephone, email, adresse, statut, cree_par) VALUES
('Bouazza', 'Mohamed', 'AB123456', '0661234567', 'mohamed.bouazza@email.com', '12 Rue Hassan II, Casablanca', 'ACTIF', 2),
('El Fassi', 'Khadija', 'CD789012', '0672345678', 'khadija.elfassi@email.com', '45 Avenue Mohammed V, Rabat', 'ACTIF', 2),
('Tazi', 'Youssef', 'EF345678', '0683456789', 'youssef.tazi@email.com', '78 Boulevard Zerktouni, Marrakech', 'ACTIF', 3);

-- Quelques comptes de test
INSERT INTO comptes (num_compte, type_compte, solde, statut, client_id, cree_par) VALUES
('CPT1714500001', 'COURANT', 15000.00, 'ACTIF', 1, 2),
('CPT1714500002', 'EPARGNE', 50000.00, 'ACTIF', 1, 2),
('CPT1714500003', 'COURANT', 8500.00, 'ACTIF', 2, 2),
('CPT1714500004', 'PROFESSIONNEL', 120000.00, 'ACTIF', 3, 3);

-- Quelques transactions de test
INSERT INTO transactions (type_transaction, montant, description, compte_source, effectue_par) VALUES
('DEPOT', 15000.00, 'Dépôt initial', 'CPT1714500001', 2),
('DEPOT', 50000.00, 'Dépôt initial', 'CPT1714500002', 2),
('DEPOT', 8500.00, 'Dépôt initial', 'CPT1714500003', 2),
('DEPOT', 120000.00, 'Dépôt initial', 'CPT1714500004', 3);
