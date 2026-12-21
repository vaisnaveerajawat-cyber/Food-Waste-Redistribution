package com.foodshare;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/deliveries")
public class DeliveryController {

    private final DeliveryService deliveryService;

    public DeliveryController(DeliveryService deliveryService) {
        this.deliveryService = deliveryService;
    }

    // Delivery agent views available deliveries
    @GetMapping("/available")
    public List<DeliveryResponse> getAvailableDeliveries(
            @RequestAttribute("authenticatedRole") String role) {

        if (!"DELIVERY_AGENT".equalsIgnoreCase(role)) {
            throw new RuntimeException("Only delivery agents can view available deliveries");
        }

        return deliveryService.getAvailableDeliveries();
    }

    // Delivery agent views their own deliveries
    @GetMapping("/my-deliveries")
    public List<DeliveryResponse> getMyDeliveries(
            @RequestAttribute("authenticatedEmail") String email,
            @RequestAttribute("authenticatedRole") String role) {

        if (!"DELIVERY_AGENT".equalsIgnoreCase(role)) {
            throw new RuntimeException("Only delivery agents can view their deliveries");
        }

        return deliveryService.getMyDeliveries(email);
    }

    // Delivery agent accepts delivery
    @PatchMapping("/{deliveryId}/accept")
    public Map<String, Object> acceptDelivery(
            @PathVariable Long deliveryId,
            @RequestAttribute("authenticatedEmail") String email,
            @RequestAttribute("authenticatedRole") String role) {

        if (!"DELIVERY_AGENT".equalsIgnoreCase(role)) {
            throw new RuntimeException("Only delivery agents can accept deliveries");
        }

        Delivery delivery =
                deliveryService.acceptDelivery(deliveryId, email);

        return Map.of(
                "message", "Delivery accepted successfully",
                "deliveryId", delivery.getId(),
                "status", delivery.getStatus()
        );
    }

    // Donor views their OTP
    @GetMapping("/{deliveryId}/donor-otp")
    public Map<String, String> getDonorOtp(
            @PathVariable Long deliveryId,
            @RequestAttribute("authenticatedEmail") String email,
            @RequestAttribute("authenticatedRole") String role) {

        if (!"DONOR".equalsIgnoreCase(role)) {
            throw new RuntimeException("Only donors can view donor OTP");
        }

        String otp = deliveryService.getDonorOtp(deliveryId, email);

        return Map.of("donorOtp", otp);
    }

    // NGO views their OTP
    @GetMapping("/{deliveryId}/ngo-otp")
    public Map<String, String> getNgoOtp(
            @PathVariable Long deliveryId,
            @RequestAttribute("authenticatedEmail") String email,
            @RequestAttribute("authenticatedRole") String role) {

        if (!"NGO".equalsIgnoreCase(role)) {
            throw new RuntimeException("Only NGOs can view NGO OTP");
        }

        String otp = deliveryService.getNgoOtp(deliveryId, email);

        return Map.of("ngoOtp", otp);
    }

    // Agent verifies donor OTP
    @PatchMapping("/{deliveryId}/verify-donor-otp")
    public Map<String, Object> verifyDonorOtp(
            @PathVariable Long deliveryId,
            @RequestBody Map<String, String> requestData,
            @RequestAttribute("authenticatedEmail") String email,
            @RequestAttribute("authenticatedRole") String role) {

        if (!"DELIVERY_AGENT".equalsIgnoreCase(role)) {
            throw new RuntimeException("Only delivery agents can verify OTP");
        }

        Delivery delivery = deliveryService.verifyDonorOtp(
                deliveryId, email, requestData.get("otp")
        );

        return Map.of(
                "message", "Donor OTP verified successfully",
                "deliveryId", delivery.getId(),
                "status", delivery.getStatus()
        );
    }

    // Agent verifies NGO OTP
    @PatchMapping("/{deliveryId}/verify-ngo-otp")
    public Map<String, Object> verifyNgoOtp(
            @PathVariable Long deliveryId,
            @RequestBody Map<String, String> requestData,
            @RequestAttribute("authenticatedEmail") String email,
            @RequestAttribute("authenticatedRole") String role) {

        if (!"DELIVERY_AGENT".equalsIgnoreCase(role)) {
            throw new RuntimeException("Only delivery agents can verify OTP");
        }

        Delivery delivery = deliveryService.verifyNgoOtp(
                deliveryId, email, requestData.get("otp")
        );

        return Map.of(
                "message", "NGO OTP verified successfully",
                "deliveryId", delivery.getId(),
                "status", delivery.getStatus()
        );
    }
}