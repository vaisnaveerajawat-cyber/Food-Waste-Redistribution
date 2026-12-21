package com.foodshare;

import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/food-requests")
public class FoodRequestController {

    private final FoodRequestService foodRequestService;

    public FoodRequestController(FoodRequestService foodRequestService) {
        this.foodRequestService = foodRequestService;
    }

    // NGO creates food request
    @PostMapping
    public Map<String, Object> createRequest(
            @RequestBody Map<String, Object> requestData,
            @RequestAttribute("authenticatedEmail") String email,
            @RequestAttribute("authenticatedRole") String role) {

        if (!"NGO".equalsIgnoreCase(role)) {
            throw new RuntimeException("Only NGOs can request food");
        }

        Long foodId = Long.valueOf(requestData.get("foodId").toString());

        Integer quantity = Integer.valueOf(
                requestData.get("requestedQuantity").toString()
        );

        String deliveryPreference =
                requestData.get("deliveryPreference").toString();

        FoodRequest savedRequest = foodRequestService.createRequest(
                foodId, quantity, deliveryPreference, email
        );

        return Map.of(
                "message", "Food request submitted successfully",
                "requestId", savedRequest.getId(),
                "foodId", savedRequest.getFood().getId(),
                "requestedQuantity", savedRequest.getRequestedQuantity(),
                "deliveryPreference", savedRequest.getDeliveryPreference(),
                "status", savedRequest.getStatus()
        );
    }

    // Donor views incoming requests
    @GetMapping("/incoming")
    public List<FoodRequestResponse> getIncomingRequests(
            @RequestAttribute("authenticatedEmail") String email,
            @RequestAttribute("authenticatedRole") String role) {

        if (!"DONOR".equalsIgnoreCase(role)) {
            throw new RuntimeException("Only donors can view incoming requests");
        }

        return foodRequestService.getIncomingRequests(email);
    }

    // NGO views own requests
    @GetMapping("/my-requests")
    public List<FoodRequestResponse> getMyRequests(
            @RequestAttribute("authenticatedEmail") String email,
            @RequestAttribute("authenticatedRole") String role) {

        if (!"NGO".equalsIgnoreCase(role)) {
            throw new RuntimeException("Only NGOs can view their requests");
        }

        return foodRequestService.getMyRequests(email);
    }

    // Donor accepts or rejects request
    @PatchMapping("/{requestId}/decision")
    public Map<String, Object> decideRequest(
            @PathVariable Long requestId,
            @RequestBody Map<String, String> requestData,
            @RequestAttribute("authenticatedEmail") String email,
            @RequestAttribute("authenticatedRole") String role) {

        if (!"DONOR".equalsIgnoreCase(role)) {
            throw new RuntimeException("Only donors can manage requests");
        }

        String decision = requestData.get("decision");

        FoodRequest updatedRequest =
                foodRequestService.decideRequest(requestId, email, decision);

        return Map.of(
                "message", "Request " + updatedRequest.getStatus().toLowerCase() + " successfully",
                "requestId", updatedRequest.getId(),
                "status", updatedRequest.getStatus()
        );
    }

    // NGO marks self-picked food as collected
    @PatchMapping("/{requestId}/collect")
    public Map<String, Object> markAsCollected(
            @PathVariable Long requestId,
            @RequestAttribute("authenticatedEmail") String email,
            @RequestAttribute("authenticatedRole") String role) {

        if (!"NGO".equalsIgnoreCase(role)) {
            throw new RuntimeException("Only NGOs can mark food as collected");
        }

        FoodRequest updatedRequest =
                foodRequestService.markSelfPickupCollected(requestId, email);

        return Map.of(
                "message", "Food marked as collected successfully",
                "requestId", updatedRequest.getId(),
                "status", updatedRequest.getStatus()
        );
    }
}