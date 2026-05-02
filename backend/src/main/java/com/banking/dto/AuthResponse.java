package com.banking.dto;

public record AuthResponse(
    String token,
    String login,
    String nomComplet,
    String role
) {}
