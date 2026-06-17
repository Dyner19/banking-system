package com.banking.controller;

import com.banking.dto.AuthRequest;
import com.banking.dto.AuthResponse;
import com.banking.entity.User;
import com.banking.security.JwtTokenProvider;
import com.banking.service.ClientService;
import com.banking.service.JournalAuditService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final JournalAuditService auditService;
    private final ClientService clientService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.login(), request.motDePasse()));

        String token = jwtTokenProvider.generateToken(authentication);
        User user = (User) authentication.getPrincipal();

        auditService.log("CONNEXION", "Connexion réussie de " + user.getNomComplet(), user.getId());

        return ResponseEntity.ok(new AuthResponse(
                token,
                user.getLogin(),
                user.getNomComplet(),
                user.getRole().name()));
    }

    /**
     * Mot de passe oublié : l'utilisateur fournit son identifiant + nouveau mot de passe
     */
    @PostMapping("/mot-de-passe-oublie")
    public ResponseEntity<Void> motDePasseOublie(
            @RequestBody java.util.Map<String, String> body) {
        String login = body.get("login");
        String nouveauMotDePasse = body.get("nouveauMotDePasse");
        if (login == null || login.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        clientService.reinitialiserMotDePasse(login, nouveauMotDePasse);
        return ResponseEntity.ok().build();
    }
}
