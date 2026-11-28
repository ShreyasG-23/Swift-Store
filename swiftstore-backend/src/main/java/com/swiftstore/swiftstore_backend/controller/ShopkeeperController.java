package com.swiftstore.swiftstore_backend.controller;

import com.swiftstore.swiftstore_backend.dto.DashboardStatsDto;
import com.swiftstore.swiftstore_backend.dto.VerifyQrDto;
import com.swiftstore.swiftstore_backend.entity.Order;
import com.swiftstore.swiftstore_backend.service.DashboardService;
import com.swiftstore.swiftstore_backend.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shopkeeper")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
@PreAuthorize("hasAnyAuthority('ADMIN', 'SHOPKEEPER')")
public class ShopkeeperController {

    private final DashboardService dashboardService;
    private final OrderService orderService;
    private final com.swiftstore.swiftstore_backend.config.DataInitializer dataInitializer;

    public ShopkeeperController(DashboardService dashboardService, OrderService orderService, com.swiftstore.swiftstore_backend.config.DataInitializer dataInitializer) {
        this.dashboardService = dashboardService;
        this.orderService = orderService;
        this.dataInitializer = dataInitializer;
    }

    // Live statistics overview
    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsDto> getStats() {
        return ResponseEntity.ok(dashboardService.getLiveStats());
    }

    // Live kitchen dispatch queue orders
    @GetMapping("/orders/live")
    public ResponseEntity<List<Order>> getLiveOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    // Update order status: Accept -> Preparing -> Ready -> Collected
    @PutMapping("/orders/{id}/status")
    public ResponseEntity<Order> updateOrderStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String status = body.get("status");
        return ResponseEntity.ok(orderService.updateStatus(id, status));
    }

    // QR scanner / Token counter verification with duplicate prevention
    @PostMapping("/verify-qr")
    public ResponseEntity<?> verifyAndCollect(@RequestBody VerifyQrDto dto) {
        try {
            Order order = orderService.verifyAndCollectOrder(dto);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Order verified and marked as COLLECTED!",
                    "order", order
            ));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(404).body(Map.of("success", false, "error", e.getMessage()));
        }
    }

    // Shopkeeper: Reset all users and test orders to start fresh
    @PostMapping("/reset-users")
    public ResponseEntity<?> resetUsers() {
        dataInitializer.resetAllUsers();
        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "All previous users and test data cleared! Fresh default accounts ready: student@swiftstore.com and admin@swiftstore.com"
        ));
    }
}
