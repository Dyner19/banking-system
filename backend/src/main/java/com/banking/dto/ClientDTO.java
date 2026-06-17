package com.banking.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ClientDTO {
    private Long id;

    @NotBlank(message = "Le nom est obligatoire")
    private String nom;

    @NotBlank(message = "Le prénom est obligatoire")
    private String prenom;

    @NotBlank(message = "Le CIN est obligatoire")
    private String cin;

    private String telephone;

    @Email(message = "Email invalide")
    private String email;

    private String adresse;
    private String statut;
    private String dateCreation;
    private String creeParNom;
    private int nombreComptes;

    // Identifiants d'accès — toujours visibles par l'agent/admin
    private String clientCode;           // Ex: CLI-A1B2C3
    private String loginGenere;          // Ex: cli.dupont.jean
    private String motDePasseTemporaire; // Mot de passe actuel en clair (consultation agent)

}
