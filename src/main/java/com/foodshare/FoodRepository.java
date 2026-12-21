package com.foodshare;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface FoodRepository extends JpaRepository<Food, Long> {

    List<Food> findByExpiryTimeBeforeAndStatus(
            LocalDateTime currentTime,
            String status
    );

    List<Food> findByStatus(String status);

    List<Food> findByExpiryTimeBetweenAndStatus(
            LocalDateTime startTime,
            LocalDateTime endTime,
            String status
    );

    // Get donations posted by a particular donor
    List<Food> findByDonor_Email(String email);
}