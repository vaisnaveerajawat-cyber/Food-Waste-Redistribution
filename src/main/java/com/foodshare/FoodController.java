package com.foodshare;

import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.Comparator;

@RestController
@RequestMapping("/api/foods")
public class FoodController {

    private final FoodService foodService;

    public FoodController(FoodService foodService) {
        this.foodService = foodService;
    }

    // Get all food donations
    @GetMapping
    public List<FoodResponse> getAllFoods() {

        return foodService.getAllFoods()
                .stream()
                .sorted(Comparator.comparingInt(food ->
                        "CRITICAL_EXPIRY".equalsIgnoreCase(food.getStatus()) ? 0 : 1
                ))
                .map(FoodResponse::new)
                .toList();
    }

    // Get donations posted by logged-in donor
    @GetMapping("/my-donations")
    public List<FoodResponse> getMyDonations(
            @RequestAttribute("authenticatedEmail") String email,
            @RequestAttribute("authenticatedRole") String role) {

        if (!"DONOR".equalsIgnoreCase(role)) {
            throw new RuntimeException(
                    "Only donors can view their donations");
        }

        return foodService.getMyDonations(email)
                .stream()
                .map(FoodResponse::new)
                .toList();
    }

    // Get food by ID
    @GetMapping("/{id}")
    public FoodResponse getFoodById(@PathVariable Long id) {

        Food food = foodService.getFoodById(id);

        // Prevent access to hidden food
        if ("HIDDEN".equalsIgnoreCase(food.getStatus())) {
            throw new RuntimeException(
                    "This food donation is not available");
        }

        return new FoodResponse(food);
    }

    // Post new food donation
    @PostMapping
    public Map<String, Object> postFood(
            @RequestBody Food food,
            @RequestAttribute("authenticatedEmail") String email,
            @RequestAttribute("authenticatedRole") String role) {

        if (!"DONOR".equalsIgnoreCase(role)) {
            throw new RuntimeException(
                    "Only donors can post food");
        }

        Food savedFood = foodService.saveFood(food, email);

        return Map.of(
                "message", "Food posted successfully",
                "foodId", savedFood.getId(),
                "status", savedFood.getStatus()
        );
    }
}
