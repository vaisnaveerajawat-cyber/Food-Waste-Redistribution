package com.foodshare;

import java.time.LocalDateTime;

public class FoodResponse {

    private Long id;
    private String foodName;
    private String foodType;
    private Integer quantity;
    private LocalDateTime preparedTime;
    private LocalDateTime expiryTime;
    private String storageCondition;
    private String pickupLocation;
    private String status;
    private String priority;
    private LocalDateTime createdAt;

    private String donorName;
    private String donorEmail;
    private String donorLocation;

    public FoodResponse(Food food) {

        this.id = food.getId();
        this.foodName = food.getFoodName();
        this.foodType = food.getFoodType();
        this.quantity = food.getQuantity();
        this.preparedTime = food.getPreparedTime();
        this.expiryTime = food.getExpiryTime();
        this.storageCondition = food.getStorageCondition();
        this.pickupLocation = food.getPickupLocation();
        this.status = food.getStatus();
        this.priority = food.getPriority();
        this.createdAt = food.getCreatedAt();

        if (food.getDonor() != null) {
            this.donorName = food.getDonor().getName();
            this.donorEmail = food.getDonor().getEmail();
            this.donorLocation = food.getDonor().getLocation();
        }
    }

    public Long getId() {
        return id;
    }

    public String getFoodName() {
        return foodName;
    }

    public String getFoodType() {
        return foodType;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public LocalDateTime getPreparedTime() {
        return preparedTime;
    }

    public LocalDateTime getExpiryTime() {
        return expiryTime;
    }

    public String getStorageCondition() {
        return storageCondition;
    }

    public String getPickupLocation() {
        return pickupLocation;
    }

    public String getStatus() {
        return status;
    }

    public String getPriority() {
        return priority;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public String getDonorName() {
        return donorName;
    }

    public String getDonorEmail() {
        return donorEmail;
    }

    public String getDonorLocation() {
        return donorLocation;
    }
}