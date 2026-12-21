package com.foodshare;

import org.springframework.data.jpa.repository.JpaRepository;

public interface FoodReportRepository extends JpaRepository<FoodReport, Long> {

    boolean existsByFood_IdAndReporter_Id(Long foodId, Long reporterId);

    long countByFood_Id(Long foodId);
}