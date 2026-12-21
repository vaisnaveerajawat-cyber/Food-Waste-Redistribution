package com.foodshare;

import java.util.Locale;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class RegisterController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public RegisterController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody User user) {

        if (user.getRole() == null || user.getRole().isBlank()) {
            return ResponseEntity.badRequest()
                    .body("Please select a role!");
        }

        // Convert frontend role into standard backend role
        String role = user.getRole()
                .trim()
                .toUpperCase(Locale.ROOT)
                .replace("-", "_");

        // Allow only these three roles
        Set<String> allowedRoles = Set.of(
                "DONOR",
                "NGO",
                "DELIVERY_AGENT"
        );

        if (!allowedRoles.contains(role)) {
            return ResponseEntity.badRequest()
                    .body("Invalid role selected!");
        }

        user.setRole(role);

        // Check duplicate email
        if (userRepository.existsByEmail(user.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Email already registered!");
        }

        // Encrypt password
        user.setPassword(
                passwordEncoder.encode(user.getPassword())
        );

        // Save user in database
        userRepository.save(user);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body("Registration successful!");
    }
}