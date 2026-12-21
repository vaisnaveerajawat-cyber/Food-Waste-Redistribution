package com.foodshare;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "deliveries")
public class Delivery {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "food_request_id", nullable = false, unique = true)
    private FoodRequest foodRequest;

    @ManyToOne
    @JoinColumn(name = "delivery_agent_id")
    private User deliveryAgent;

    private String status = "AVAILABLE";

    private String donorOtp;

    private String ngoOtp;

    private LocalDateTime createdAt = LocalDateTime.now();

    public Delivery() {
    }

    public Long getId() {
        return id;
    }

    public FoodRequest getFoodRequest() {
        return foodRequest;
    }

    public void setFoodRequest(FoodRequest foodRequest) {
        this.foodRequest = foodRequest;
    }

    public User getDeliveryAgent() {
        return deliveryAgent;
    }

    public void setDeliveryAgent(User deliveryAgent) {
        this.deliveryAgent = deliveryAgent;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getDonorOtp() {
        return donorOtp;
    }

    public void setDonorOtp(String donorOtp) {
        this.donorOtp = donorOtp;
    }

    public String getNgoOtp() {
        return ngoOtp;
    }

    public void setNgoOtp(String ngoOtp) {
        this.ngoOtp = ngoOtp;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}