package com.foodshare;

import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    // Get all notifications
    @GetMapping
    public List<Notification> getMyNotifications(
            @RequestAttribute("authenticatedEmail") String email) {

        return notificationService.getMyNotifications(email);
    }

    // Get unread notification count
    @GetMapping("/unread-count")
    public Map<String, Long> getUnreadCount(
            @RequestAttribute("authenticatedEmail") String email) {

        return Map.of(
                "unreadCount",
                notificationService.getUnreadCount(email)
        );
    }

    // Mark one notification as read
    @PatchMapping("/{notificationId}/read")
    public Map<String, String> markAsRead(
            @PathVariable Long notificationId,
            @RequestAttribute("authenticatedEmail") String email) {

        notificationService.markAsRead(notificationId, email);

        return Map.of("message", "Notification marked as read");
    }

    // Mark all notifications as read
    @PatchMapping("/read-all")
    public Map<String, String> markAllAsRead(
            @RequestAttribute("authenticatedEmail") String email) {

        notificationService.markAllAsRead(email);

        return Map.of("message", "All notifications marked as read");
    }
}