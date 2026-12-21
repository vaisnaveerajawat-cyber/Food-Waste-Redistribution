package com.foodshare;

import java.time.LocalDateTime;

public class FoodRequestResponse {

    private Long requestId;
    private Long deliveryId;
    private String deliveryStatus;

    private Integer requestedQuantity;
    private String status;
    private LocalDateTime requestDate;

    private Long foodId;
    private String foodName;

    private String ngoName;
    private String ngoEmail;
    private String ngoLocation;

    private String deliveryPreference;

    public FoodRequestResponse(FoodRequest request) {

        this.requestId = request.getId();
        this.requestedQuantity = request.getRequestedQuantity();
        this.status = request.getStatus();
        this.requestDate = request.getRequestDate();

        this.foodId = request.getFood().getId();
        this.foodName = request.getFood().getFoodName();

        this.ngoName = request.getNgo().getName();
        this.ngoEmail = request.getNgo().getEmail();
        this.ngoLocation = request.getNgo().getLocation();

        this.deliveryPreference = request.getDeliveryPreference();
    }

    public Long getRequestId() {
        return requestId;
    }

    public Long getDeliveryId() {
        return deliveryId;
    }

    public void setDeliveryId(Long deliveryId) {
        this.deliveryId = deliveryId;
    }

    public String getDeliveryStatus() {
        return deliveryStatus;
    }

    public void setDeliveryStatus(String deliveryStatus) {
        this.deliveryStatus = deliveryStatus;
    }

    public Integer getRequestedQuantity() {
        return requestedQuantity;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getRequestDate() {
        return requestDate;
    }

    public Long getFoodId() {
        return foodId;
    }

    public String getFoodName() {
        return foodName;
    }

    public String getNgoName() {
        return ngoName;
    }

    public String getNgoEmail() {
        return ngoEmail;
    }

    public String getNgoLocation() {
        return ngoLocation;
    }

    public String getDeliveryPreference() {
        return deliveryPreference;
    }
}