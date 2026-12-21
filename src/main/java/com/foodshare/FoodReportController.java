package com.foodshare;

import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/food-reports")
public class FoodReportController {

    private final FoodReportService foodReportService;

    public FoodReportController(FoodReportService foodReportService) {
        this.foodReportService = foodReportService;
    }

    @PostMapping("/{foodId}")
    public Map<String, Object> reportFood(
            @PathVariable Long foodId,
            @RequestBody(required = false) Map<String, String> request,
            @RequestAttribute("authenticatedEmail") String email) {

        // Validate food ID
        if (foodId == null || foodId <= 0) {
            throw new RuntimeException("Invalid food ID");
        }

        // Validate request body
        if (request == null) {
            throw new RuntimeException("Request body is required");
        }

        // Get report reason
        String reason = request.get("reason");

        if (reason == null || reason.isBlank()) {
            throw new RuntimeException("Please provide a report reason");
        }

        return foodReportService.reportFood(foodId, email, reason);
    }
}