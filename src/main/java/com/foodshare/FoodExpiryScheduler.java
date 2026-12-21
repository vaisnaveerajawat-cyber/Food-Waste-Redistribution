package com.foodshare;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class FoodExpiryScheduler {

    private final FoodRepository foodRepository;
    private final FoodRequestRepository foodRequestRepository;

    public FoodExpiryScheduler(
            FoodRepository foodRepository,
            FoodRequestRepository foodRequestRepository) {

        this.foodRepository = foodRepository;
        this.foodRequestRepository = foodRequestRepository;
    }

    // Runs automatically after every 5 minutes
    @Scheduled(fixedRate = 300000)
    public void checkFoodExpiry() {

        LocalDateTime twoHoursAgo = LocalDateTime.now().minusHours(2);

        List<Food> foods = foodRepository.findAll();

        for (Food food : foods) {

            if ("AVAILABLE".equalsIgnoreCase(food.getStatus())
                    && food.getPreparedTime() != null
                    && food.getPreparedTime().isBefore(twoHoursAgo)) {

                boolean alreadyAccepted =
                        foodRequestRepository.existsByFood_IdAndStatus(
                                food.getId(), "ACCEPTED");

                if (!alreadyAccepted) {

                    food.setStatus("CRITICAL_EXPIRY");

                    foodRepository.save(food);

                    System.out.println(
                            "CRITICAL EXPIRY ALERT: " + food.getFoodName()
                    );
                }
            }
        }
    }
}