package com.banking.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class DemandeTransactionDTO {
    private Long id;

    @NotBlank(message = "Le type de transaction est obligatoire")
    private String typeTransaction; // DEPOT, RETRAIT, VIREMENT

    @NotNull(message = "Le montant est obligatoire")
    @DecimalMin(value = "0.01", message = "Le montant doit être supérieur à 0")
    private BigDecimal montant;

    private String description;

    @NotBlank(message = "Le numéro de compte source est obligatoire")
    private String compteSource;

    private String compteDestination; // Pour virements

    // Champs retournés en réponse
    private String statut;
    private String dateCreation;
    private String dateMiseAJour;
    private String motifRefus;
    private String clientNom;
    private String clientCode;
    private String traitePar;

    // Infos comptes pour affichage
    private String compteSourceNumero;
    private String compteDestinationNumero;
}
