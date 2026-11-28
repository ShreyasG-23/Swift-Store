package com.swiftstore.swiftstore_backend.controller;

import com.swiftstore.swiftstore_backend.dto.CreateOrderDto;
import com.swiftstore.swiftstore_backend.entity.Order;
import com.swiftstore.swiftstore_backend.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // Student places a pre-order
    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody CreateOrderDto dto, Authentication authentication) {
        String email = authentication.getName();
        try {
            Order order = orderService.createOrder(email, dto);
            return ResponseEntity.ok(order);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Student views own orders
    @GetMapping("/my")
    public ResponseEntity<List<Order>> myOrders(Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(orderService.getOrdersForUser(email));
    }

    // Get order by ID (with full items)
    @GetMapping("/{id}")
    public ResponseEntity<?> getOrderById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(orderService.getOrderById(id));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(Map.of("error", e.getMessage()));
        }
    }

    // Shopkeeper views all orders
    @GetMapping
    public ResponseEntity<?> allOrders() {
        List<Order> orders = orderService.getAllOrders();
        return ResponseEntity.ok(orders);
    }

    // Shopkeeper updates status
    @PutMapping("/{id}/status")
    public ResponseEntity<Order> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String status = body.get("status");
        return ResponseEntity.ok(orderService.updateStatus(id, status));
    }
}
