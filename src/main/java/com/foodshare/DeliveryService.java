package com.foodshare;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;

@Service
public class DeliveryService {

    private final DeliveryRepository deliveryRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    private final SecureRandom random = new SecureRandom();

    public DeliveryService(
            DeliveryRepository deliveryRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.deliveryRepository = deliveryRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // View available deliveries
    @Transactional(readOnly = true)
    public List<DeliveryResponse> getAvailableDeliveries() {

        return deliveryRepository.findByStatus("AVAILABLE")
                .stream()
                .map(DeliveryResponse::new)
                .toList();
    }

    // Agent views own deliveries
    @Transactional(readOnly = true)
    public List<DeliveryResponse> getMyDeliveries(String email) {

        return deliveryRepository
                .findByDeliveryAgent_Email(email)
                .stream()
                .map(DeliveryResponse::new)
                .toList();
    }

    // Agent accepts delivery
    @Transactional
    public Delivery acceptDelivery(Long deliveryId, String email) {

        User agent = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Delivery agent not found"));

        if (!"DELIVERY_AGENT".equalsIgnoreCase(agent.getRole())) {
            throw new RuntimeException(
                    "Only delivery agents can accept deliveries");
        }

        Delivery delivery = deliveryRepository.findById(deliveryId)
                .orElseThrow(() ->
                        new RuntimeException("Delivery not found"));

        if (!"AVAILABLE".equalsIgnoreCase(delivery.getStatus())) {
            throw new RuntimeException(
                    "This delivery is no longer available");
        }

        delivery.setDeliveryAgent(agent);

        // Generate separate OTPs for donor and NGO
        delivery.setDonorOtp(generateOtp());
        delivery.setNgoOtp(generateOtp());

        delivery.setStatus("ASSIGNED");

        Delivery savedDelivery = deliveryRepository.save(delivery);

        // Notify NGO
        User ngo = delivery.getFoodRequest().getNgo();

        notificationService.createNotification(
                ngo,
                "A delivery agent has been assigned to your food delivery."
        );

        return savedDelivery;
    }

    // Generate six-digit OTP
    private String generateOtp() {
        return String.format("%06d", random.nextInt(1000000));
    }

    // Donor views their OTP
    @Transactional(readOnly = true)
    public String getDonorOtp(Long deliveryId, String email) {

        Delivery delivery = getDelivery(deliveryId);

        String donorEmail = delivery.getFoodRequest()
                .getFood().getDonor().getEmail();

        if (!donorEmail.equalsIgnoreCase(email)) {
            throw new RuntimeException(
                    "You cannot access this OTP");
        }

        if (delivery.getDonorOtp() == null) {
            throw new RuntimeException(
                    "Donor OTP not generated");
        }

        return delivery.getDonorOtp();
    }

    // NGO views their OTP
    @Transactional(readOnly = true)
    public String getNgoOtp(Long deliveryId, String email) {

        Delivery delivery = getDelivery(deliveryId);

        String ngoEmail = delivery.getFoodRequest()
                .getNgo().getEmail();

        if (!ngoEmail.equalsIgnoreCase(email)) {
            throw new RuntimeException(
                    "You cannot access this OTP");
        }

        if (delivery.getNgoOtp() == null) {
            throw new RuntimeException(
                    "NGO OTP not generated");
        }

        return delivery.getNgoOtp();
    }

    // Agent verifies donor OTP
    @Transactional
    public Delivery verifyDonorOtp(
            Long deliveryId, String email, String otp) {

        Delivery delivery = getDelivery(deliveryId);

        checkAssignedAgent(delivery, email);

        if (!"ASSIGNED".equalsIgnoreCase(delivery.getStatus())) {
            throw new RuntimeException(
                    "Delivery is not ready for pickup");
        }

        // Validate OTP safely
        if (otp == null || !otp.equals(delivery.getDonorOtp())) {
            throw new RuntimeException("Invalid donor OTP");
        }

        delivery.setStatus("IN_TRANSIT");

        Delivery savedDelivery = deliveryRepository.save(delivery);

        // Notify NGO that food has been picked up
        User ngo = delivery.getFoodRequest().getNgo();

        notificationService.createNotification(
                ngo,
                "Your food has been picked up by the delivery agent and is now on the way."
        );

        return savedDelivery;
    }

    // Agent verifies NGO OTP
    @Transactional
    public Delivery verifyNgoOtp(
            Long deliveryId, String email, String otp) {

        Delivery delivery = getDelivery(deliveryId);

        checkAssignedAgent(delivery, email);

        if (!"IN_TRANSIT".equalsIgnoreCase(delivery.getStatus())) {
            throw new RuntimeException(
                    "Food is not in transit");
        }

        // Validate OTP safely
        if (otp == null || !otp.equals(delivery.getNgoOtp())) {
            throw new RuntimeException("Invalid NGO OTP");
        }

        delivery.setStatus("COMPLETED");

        Delivery savedDelivery = deliveryRepository.save(delivery);

        // Notify donor
        User donor = delivery.getFoodRequest()
                .getFood().getDonor();

        notificationService.createNotification(
                donor,
                "Your donated food has been successfully delivered to the NGO."
        );

        // Notify NGO
        User ngo = delivery.getFoodRequest().getNgo();

        notificationService.createNotification(
                ngo,
                "Your food delivery has been completed successfully."
        );

        return savedDelivery;
    }

    // Find delivery
    private Delivery getDelivery(Long deliveryId) {

        return deliveryRepository.findById(deliveryId)
                .orElseThrow(() ->
                        new RuntimeException("Delivery not found"));
    }

    // Check whether delivery belongs to this agent
    private void checkAssignedAgent(
            Delivery delivery, String email) {

        if (delivery.getDeliveryAgent() == null ||
                !delivery.getDeliveryAgent()
                        .getEmail().equalsIgnoreCase(email)) {

            throw new RuntimeException(
                    "This delivery is not assigned to you");
        }
    }
}
