package com.swiftstore.swiftstore_backend.controller;

import com.swiftstore.swiftstore_backend.dto.PaymentVerificationDto;
import com.swiftstore.swiftstore_backend.entity.Order;
import com.swiftstore.swiftstore_backend.service.PaymentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    // Create payment intent with server-verified amount
    @PostMapping("/create-intent")
    public ResponseEntity<?> createIntent(@RequestBody Map<String, Long> payload) {
        Long orderId = payload.get("orderId");
        if (orderId == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "orderId is required"));
        }
        try {
            Map<String, Object> intent = paymentService.createPaymentIntent(orderId);
            return ResponseEntity.ok(intent);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Verify payment signature / transaction and confirm order
    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(@RequestBody PaymentVerificationDto dto) {
        try {
            Order updatedOrder = paymentService.verifyPayment(dto);
            return ResponseEntity.ok(Map.of(
                    "message", "Payment verified successfully! Pre-order is now confirmed for preparation.",
                    "order", updatedOrder
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
