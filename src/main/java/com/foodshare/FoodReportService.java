package com.foodshare;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
public class FoodReportService {

    private final FoodReportRepository foodReportRepository;
    private final FoodRepository foodRepository;
    private final UserRepository userRepository;

    public FoodReportService(
            FoodReportRepository foodReportRepository,
            FoodRepository foodRepository,
            UserRepository userRepository) {

        this.foodReportRepository = foodReportRepository;
        this.foodRepository = foodRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Map<String, Object> reportFood(
            Long foodId,
            String email,
            String reason) {

        // Check user
        User ngo = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Only NGO can report food
        if (!"NGO".equalsIgnoreCase(ngo.getRole())) {
            throw new RuntimeException("Only NGOs can report food");
        }

        // Validate report reason
        if (reason == null || reason.isBlank()) {
            throw new RuntimeException("Report reason is required");
        }

        // Check food exists
        Food food = foodRepository.findById(foodId)
                .orElseThrow(() -> new RuntimeException("Food not found"));

        // Prevent reporting hidden food
        if ("HIDDEN".equalsIgnoreCase(food.getStatus())) {
            throw new RuntimeException("This food listing is already hidden");
        }

        // Prevent duplicate reports from same NGO
        if (foodReportRepository.existsByFood_IdAndReporter_Id(
                foodId, ngo.getId())) {

            throw new RuntimeException("You have already reported this food");
        }

        // Create report
        FoodReport report = new FoodReport();
        report.setFood(food);
        report.setReporter(ngo);
        report.setReason(reason);

        foodReportRepository.save(report);

        // Count total reports
        long reportCount = foodReportRepository.countByFood_Id(foodId);

        // Hide food after more than 3 reports
        if (reportCount > 3) {
            food.setStatus("HIDDEN");
            foodRepository.save(food);
        }

        return Map.of(
                "message", reportCount > 3
                        ? "Food listing hidden due to multiple reports"
                        : "Food reported successfully",
                "reportCount", reportCount,
                "status", food.getStatus()
        );
    }
}