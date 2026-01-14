package com.swiftstore.swiftstore_backend.controller;

import com.swiftstore.swiftstore_backend.entity.Order;
import com.swiftstore.swiftstore_backend.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:5173")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // ✅ User places an order
    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody Order order, Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(orderService.createOrder(email, order));
    }

    // ✅ User views own orders
    @GetMapping("/my")
    public ResponseEntity<List<Order>> myOrders(Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(orderService.getOrdersForUser(email));
    }

    // ✅ Admin views all orders (grouped)
    @GetMapping
    public ResponseEntity<?> allOrders() {
        List<Order> orders = orderService.getAllOrders();
        if (orders.isEmpty()) return ResponseEntity.ok(Map.of("message", "No orders yet"));
        return ResponseEntity.ok(orders);
    }

    // ✅ Admin updates order status
    @PutMapping("/{id}/status")
    public ResponseEntity<Order> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String status = body.get("status");
        return ResponseEntity.ok(orderService.updateStatus(id, status));
    }
}
