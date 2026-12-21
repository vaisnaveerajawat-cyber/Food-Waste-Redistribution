package com.foodshare;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class FoodRequestService {

    private final FoodRequestRepository foodRequestRepository;
    private final FoodRepository foodRepository;
    private final UserRepository userRepository;
    private final DeliveryRepository deliveryRepository;
    private final NotificationService notificationService;

    public FoodRequestService(
            FoodRequestRepository foodRequestRepository,
            FoodRepository foodRepository,
            UserRepository userRepository,
            DeliveryRepository deliveryRepository,
            NotificationService notificationService) {

        this.foodRequestRepository = foodRequestRepository;
        this.foodRepository = foodRepository;
        this.userRepository = userRepository;
        this.deliveryRepository = deliveryRepository;
        this.notificationService = notificationService;
    }

    private FoodRequestResponse toResponse(FoodRequest request) {

        FoodRequestResponse response = new FoodRequestResponse(request);

        deliveryRepository.findByFoodRequest_Id(request.getId())
                .ifPresent(delivery -> {
                    response.setDeliveryId(delivery.getId());
                    response.setDeliveryStatus(delivery.getStatus());
                });

        return response;
    }

    // Validate food availability and expiry
    private void validateFoodAvailability(Food food) {

        if (!"AVAILABLE".equalsIgnoreCase(food.getStatus())
                && !"CRITICAL_EXPIRY".equalsIgnoreCase(food.getStatus())) {

            throw new RuntimeException("Food is not available");
        }

        if (food.getExpiryTime() == null
                || !food.getExpiryTime().isAfter(LocalDateTime.now())) {

            throw new RuntimeException("This food has expired");
        }
    }

    // NGO creates food request
    @Transactional
    public FoodRequest createRequest(
            Long foodId,
            Integer quantity,
            String deliveryPreference,
            String email) {

        if (quantity == null || quantity <= 0) {
            throw new RuntimeException(
                    "Quantity must be greater than zero");
        }

        if (deliveryPreference == null ||
                (!deliveryPreference.equalsIgnoreCase("SELF_PICKUP")
                && !deliveryPreference.equalsIgnoreCase("NEED_DELIVERY_AGENT"))) {

            throw new RuntimeException("Invalid delivery preference");
        }

        User ngo = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("NGO not found"));

        if (!"NGO".equalsIgnoreCase(ngo.getRole())) {
            throw new RuntimeException(
                    "Only NGOs can request food");
        }

        Food food = foodRepository.findById(foodId)
                .orElseThrow(() ->
                        new RuntimeException("Food not found"));

        validateFoodAvailability(food);

        Integer pendingQuantity =
                foodRequestRepository.getPendingQuantityByFoodId(foodId);

        if (pendingQuantity == null) {
            pendingQuantity = 0;
        }

        Integer availableQuantity =
                food.getQuantity() - pendingQuantity;

        if (quantity > availableQuantity) {
            throw new RuntimeException(
                    "Requested quantity exceeds remaining available quantity. Available: "
                            + availableQuantity
            );
        }

        FoodRequest request = new FoodRequest();

        request.setFood(food);
        request.setNgo(ngo);
        request.setRequestedQuantity(quantity);
        request.setDeliveryPreference(
                deliveryPreference.toUpperCase());
        request.setStatus("PENDING");

        FoodRequest savedRequest =
                foodRequestRepository.save(request);

        // Notify donor
        notificationService.createNotification(
                food.getDonor(),
                ngo.getName() + " requested " + quantity
                        + " quantity of " + food.getFoodName()
        );

        return savedRequest;
    }

    // Donor views incoming requests
    @Transactional(readOnly = true)
    public List<FoodRequestResponse> getIncomingRequests(String email) {

        return foodRequestRepository
                .findByFood_Donor_EmailIgnoreCase(email)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // NGO views own requests
    @Transactional(readOnly = true)
    public List<FoodRequestResponse> getMyRequests(String email) {

        return foodRequestRepository
                .findByNgo_EmailIgnoreCase(email)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Donor accepts or rejects request
    @Transactional
    public FoodRequest decideRequest(
            Long requestId, String email, String decision) {

        FoodRequest request = foodRequestRepository.findById(requestId)
                .orElseThrow(() ->
                        new RuntimeException("Food request not found"));

        Food food = request.getFood();

        // Verify donor ownership
        if (!food.getDonor().getEmail().equalsIgnoreCase(email)) {
            throw new RuntimeException(
                    "You cannot manage this request");
        }

        if (!"PENDING".equalsIgnoreCase(request.getStatus())) {
            throw new RuntimeException(
                    "This request has already been processed");
        }

        if ("ACCEPT".equalsIgnoreCase(decision)) {

            // Check availability and expiry again
            validateFoodAvailability(food);

            Integer availableQuantity = food.getQuantity();
            Integer requestedQuantity = request.getRequestedQuantity();

            if (requestedQuantity > availableQuantity) {
                throw new RuntimeException(
                        "Not enough food quantity available");
            }

            food.setQuantity(
                    availableQuantity - requestedQuantity);

            if (food.getQuantity() == 0) {
                food.setStatus("UNAVAILABLE");
            }

            foodRepository.save(food);

            request.setStatus("ACCEPTED");

            // Create delivery if agent is required
            if ("NEED_DELIVERY_AGENT".equalsIgnoreCase(
                    request.getDeliveryPreference())) {

                Delivery delivery = new Delivery();

                delivery.setFoodRequest(request);
                delivery.setStatus("AVAILABLE");

                deliveryRepository.save(delivery);

                // Notify all delivery agents
                List<User> deliveryAgents =
                        userRepository.findByRoleIgnoreCase(
                                "DELIVERY_AGENT");

                for (User agent : deliveryAgents) {

                    notificationService.createNotification(
                            agent,
                            "A new food delivery is available. Please check the Available Deliveries section."
                    );
                }
            }

            // Notify NGO
            notificationService.createNotification(
                    request.getNgo(),
                    "Your request for " + food.getFoodName()
                            + " has been accepted by the donor."
            );

        } else if ("REJECT".equalsIgnoreCase(decision)) {

            request.setStatus("REJECTED");

            // Notify NGO
            notificationService.createNotification(
                    request.getNgo(),
                    "Your request for " + food.getFoodName()
                            + " has been rejected by the donor."
            );

        } else {

            throw new RuntimeException(
                    "Decision must be ACCEPT or REJECT");
        }

        return foodRequestRepository.save(request);
    }

    // NGO marks self-pickup food as collected
    @Transactional
    public FoodRequest markSelfPickupCollected(
            Long requestId, String email) {

        FoodRequest request = foodRequestRepository.findById(requestId)
                .orElseThrow(() ->
                        new RuntimeException("Food request not found"));

        // Verify NGO ownership
        if (!request.getNgo().getEmail().equalsIgnoreCase(email)) {
            throw new RuntimeException(
                    "You cannot collect this request");
        }

        if (!"ACCEPTED".equalsIgnoreCase(request.getStatus())) {
            throw new RuntimeException(
                    "Only accepted requests can be collected");
        }

        if (!"SELF_PICKUP".equalsIgnoreCase(
                request.getDeliveryPreference())) {

            throw new RuntimeException(
                    "This request is not for self pickup");
        }

        request.setStatus("COMPLETED");

        FoodRequest savedRequest =
                foodRequestRepository.save(request);

        // Notify NGO
        notificationService.createNotification(
                request.getNgo(),
                "You have successfully collected "
                        + request.getFood().getFoodName() + "."
        );

        return savedRequest;
    }
}