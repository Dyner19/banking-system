package com.banking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class CompteDTO {
    private String numCompte;

    @NotBlank(message = "Le type de compte est obligatoire")
    private String typeCompte;

    private BigDecimal solde;
    private String statut;
    private String dateCreation;

    @NotNull(message = "L'ID du client est obligatoire")
    private Long clientId;

    private String clientNom;
    private String clientPrenom;
    private String creeParNom;
}
