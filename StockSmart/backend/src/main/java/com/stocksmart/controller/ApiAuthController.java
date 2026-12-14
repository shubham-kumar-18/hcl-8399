package com.stocksmart.controller;

import com.stocksmart.dto.CurrentUserResponse;
import com.stocksmart.dto.RegistrationForm;
import com.stocksmart.service.RegistrationService;
import com.stocksmart.util.CurrentWorkspace;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class ApiAuthController {
    private final CurrentWorkspace workspace;
    private final RegistrationService registrationService;

    public ApiAuthController(
            CurrentWorkspace workspace, RegistrationService registrationService) {
        this.workspace = workspace;
        this.registrationService = registrationService;
    }

    @GetMapping("/csrf")
    public Map<String, String> csrfToken(CsrfToken csrfToken) {
        return Map.of("token", csrfToken.getToken());
    }

    @GetMapping("/me")
    public CurrentUserResponse currentUser(Authentication authentication) {
        var user = workspace.user(authentication);
        return new CurrentUserResponse(
                user.getFullName(), user.getEmail(), user.getOrganization().getName());
    }

    @PostMapping("/register")
    public ResponseEntity<Void> register(@Valid @RequestBody RegistrationForm form) {
        registrationService.register(form);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }
}
