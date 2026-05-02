package com.banking.dto;

import jakarta.validation.constraints.NotBlank;

public record AuthRequest(
    @NotBlank(message = "Le login est obligatoire")
    String login,
    @NotBlank(message = "Le mot de passe est obligatoire")
    String motDePasse
) {}
