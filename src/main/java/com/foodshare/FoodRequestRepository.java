package com.foodshare;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface FoodRequestRepository extends JpaRepository<FoodRequest, Long> {

    List<FoodRequest> findByFood_Donor_EmailIgnoreCase(String email);

    List<FoodRequest> findByNgo_EmailIgnoreCase(String email);

    boolean existsByFood_IdAndStatus(Long foodId, String status);

    @Query("SELECT COALESCE(SUM(fr.requestedQuantity), 0) " +
           "FROM FoodRequest fr " +
           "WHERE fr.food.id = :foodId AND UPPER(fr.status) = 'PENDING'")
    Integer getPendingQuantityByFoodId(@Param("foodId") Long foodId);
}