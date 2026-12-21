package com.foodshare;

import java.util.Map;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/test")
public class ProtectedController {

    // Common protected API
    @GetMapping("/protected")
    public ResponseEntity<Map<String, String>> getProtectedData(
            HttpServletRequest request) {

        Object email = request.getAttribute("authenticatedEmail");
        Object role = request.getAttribute("authenticatedRole");

        if (email == null || role == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication required"));
        }

        return ResponseEntity.ok(
                Map.of(
                        "message", "Authentication successful",
                        "email", email.toString(),
                        "role", role.toString()
                )
        );
    }

    // DONOR only API
    @GetMapping("/donor")
    public ResponseEntity<Map<String, String>> donorAccess(
            HttpServletRequest request) {

        return checkRole(request, "DONOR");
    }

    // NGO only API
    @GetMapping("/ngo")
    public ResponseEntity<Map<String, String>> ngoAccess(
            HttpServletRequest request) {

        return checkRole(request, "NGO");
    }

    // DELIVERY_AGENT only API
    @GetMapping("/delivery-agent")
    public ResponseEntity<Map<String, String>> deliveryAgentAccess(
            HttpServletRequest request) {

        return checkRole(request, "DELIVERY_AGENT");
    }

    // Common method to check user role
    private ResponseEntity<Map<String, String>> checkRole(
            HttpServletRequest request, String requiredRole) {

        Object email = request.getAttribute("authenticatedEmail");
        Object role = request.getAttribute("authenticatedRole");

        if (email == null || role == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication required"));
        }

        String userRole = role.toString();

        if (!requiredRole.equals(userRole)) {
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body(Map.of(
                            "message", "Access denied. " + requiredRole + " role required.",
                            "yourRole", userRole
                    ));
        }

        return ResponseEntity.ok(
                Map.of(
                        "message", requiredRole + " access granted",
                        "email", email.toString(),
                        "role", userRole
                )
        );
    }
}