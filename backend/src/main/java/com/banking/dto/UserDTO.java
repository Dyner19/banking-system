package com.banking.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UserDTO {
    private Long id;

    @NotBlank(message = "Le login est obligatoire")
    private String login;

    private String motDePasse;

    @NotBlank(message = "Le nom complet est obligatoire")
    private String nomComplet;

    @NotBlank(message = "Le rôle est obligatoire")
    private String role;

    private Boolean actif;
    private String dateCreation;
}
