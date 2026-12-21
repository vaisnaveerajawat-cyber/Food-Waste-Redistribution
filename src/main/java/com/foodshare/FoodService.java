package com.foodshare;

import org.springframework.stereotype.Service;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class FoodService {

    private final FoodRepository foodRepository;
    private final UserRepository userRepository;

    public FoodService(
            FoodRepository foodRepository,
            UserRepository userRepository) {

        this.foodRepository = foodRepository;
        this.userRepository = userRepository;
    }

    // Save food donation
    @Transactional
    public Food saveFood(Food food, String email) {

        User donor = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Donor not found"));

        // Verify donor role
        if (!"DONOR".equalsIgnoreCase(donor.getRole())) {
            throw new RuntimeException(
                    "Only donors can post food");
        }

        // Validate prepared time and expiry time
        if (food.getPreparedTime() == null
                || food.getExpiryTime() == null) {

            throw new RuntimeException(
                    "Prepared time and expiry time are required");
        }

        if (!food.getExpiryTime().isAfter(food.getPreparedTime())) {

            throw new RuntimeException(
                    "Expiry time must be after prepared time. Please select the correct expiry date."
            );
        }

        // Set trusted server-side values
        food.setDonor(donor);
        food.setStatus("AVAILABLE");
        food.setPriority("NORMAL");

        return foodRepository.save(food);
    }

    // Get all food donations (Hidden food will not be shown)
    @Transactional(readOnly = true)
    public List<Food> getAllFoods() {

        return foodRepository.findAll()
                .stream()
                .filter(food ->
                        !"HIDDEN".equalsIgnoreCase(food.getStatus()))
                .toList();
    }

    // Get donations of logged-in donor
    @Transactional(readOnly = true)
    public List<Food> getMyDonations(String email) {

        User donor = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Donor not found"));

        if (!"DONOR".equalsIgnoreCase(donor.getRole())) {
            throw new RuntimeException(
                    "Only donors can view their donations");
        }

        return foodRepository.findByDonor_Email(email);
    }

    // Get food by ID
    @Transactional(readOnly = true)
    public Food getFoodById(Long id) {

        return foodRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Food not found"));
    }

    // AUTOMATIC FOOD EXPIRY AND PRIORITY MANAGEMENT
    @Scheduled(fixedRate = 60000)
    @Transactional
    public void updateFoodPriorities() {

        LocalDateTime now = LocalDateTime.now();

        List<Food> foods = foodRepository.findAll();

        for (Food food : foods) {

            // Do not change hidden food status
            if ("HIDDEN".equalsIgnoreCase(food.getStatus())) {
                continue;
            }

            // Process only available food
            if (!"AVAILABLE".equalsIgnoreCase(food.getStatus())
                    && !"CRITICAL_EXPIRY".equalsIgnoreCase(food.getStatus())) {
                continue;
            }

            // Check whether food has expired
            if (food.getExpiryTime() != null
                    && !food.getExpiryTime().isAfter(now)) {

                food.setStatus("EXPIRED");
                foodRepository.save(food);
                continue;
            }

            // Food unaccepted for more than 2 hours
            if (food.getCreatedAt() != null
                    && food.getCreatedAt().isBefore(now.minusHours(2))) {

                food.setPriority("CRITICAL");
            }

            // Food expiry is within the next 2 hours
            else if (food.getExpiryTime() != null
                    && !food.getExpiryTime().isAfter(now.plusHours(2))) {

                food.setPriority("HIGH");
            }

            else {
                food.setPriority("NORMAL");
            }

            foodRepository.save(food);
        }
    }
}
