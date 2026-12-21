package com.foodshare;

public class DeliveryResponse {

    private Long deliveryId;
    private Long foodRequestId;
    private Long foodId;
    private String foodName;
    private Integer quantity;
    private String pickupLocation;
    private String donorName;
    private String donorLocation;
    private String ngoName;
    private String ngoLocation;
    private String status;

    public DeliveryResponse(Delivery delivery) {

        this.deliveryId = delivery.getId();
        this.status = delivery.getStatus();

        FoodRequest request = delivery.getFoodRequest();
        Food food = request.getFood();

        this.foodRequestId = request.getId();
        this.foodId = food.getId();
        this.foodName = food.getFoodName();
        this.quantity = request.getRequestedQuantity();
        this.pickupLocation = food.getPickupLocation();

        this.donorName = food.getDonor().getName();
        this.donorLocation = food.getDonor().getLocation();

        this.ngoName = request.getNgo().getName();
        this.ngoLocation = request.getNgo().getLocation();
    }

    public Long getDeliveryId() {
        return deliveryId;
    }

    public Long getFoodRequestId() {
        return foodRequestId;
    }

    public Long getFoodId() {
        return foodId;
    }

    public String getFoodName() {
        return foodName;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public String getPickupLocation() {
        return pickupLocation;
    }

    public String getDonorName() {
        return donorName;
    }

    public String getDonorLocation() {
        return donorLocation;
    }

    public String getNgoName() {
        return ngoName;
    }

    public String getNgoLocation() {
        return ngoLocation;
    }

    public String getStatus() {
        return status;
    }
}