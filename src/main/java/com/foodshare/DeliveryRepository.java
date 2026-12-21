package com.foodshare;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DeliveryRepository extends JpaRepository<Delivery, Long> {

    List<Delivery> findByStatus(String status);

    List<Delivery> findByDeliveryAgent_Email(String email);

    Optional<Delivery> findByFoodRequest_Id(Long requestId);
}