package com.medistock.backend.controller;

import com.medistock.backend.dto.AuthResponse;
import com.medistock.backend.dto.LoginRequest;
import com.medistock.backend.dto.RegisterRequest;
import com.medistock.backend.entity.User;
import com.medistock.backend.service.AuthService;
import com.medistock.backend.service.JwtService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;

    public AuthController(AuthService authService, JwtService jwtService) {
        this.authService = authService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        User user = authService.register(
            request.getUsername(),
            request.getEmail(),
            request.getPassword()
        );

        String token = jwtService.generateToken(user.getUsername());

        AuthResponse response = new AuthResponse(
            token,
            user.getUsername(),
            user.getRole()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request) {

        User user = authService.login(
            request.getUsername(),
            request.getPassword()
        );

        String token = jwtService.generateToken(user.getUsername());

        AuthResponse response = new AuthResponse(
            token,
            user.getUsername(),
            user.getRole()
        );

        return ResponseEntity.ok(response);
    }
}