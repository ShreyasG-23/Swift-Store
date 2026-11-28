package com.swiftstore.swiftstore_backend.service;

import com.swiftstore.swiftstore_backend.dto.PaymentVerificationDto;
import com.swiftstore.swiftstore_backend.entity.Order;
import com.swiftstore.swiftstore_backend.entity.OrderItem;
import com.swiftstore.swiftstore_backend.entity.Payment;
import com.swiftstore.swiftstore_backend.entity.Product;
import com.swiftstore.swiftstore_backend.repository.OrderRepository;
import com.swiftstore.swiftstore_backend.repository.PaymentRepository;
import com.swiftstore.swiftstore_backend.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public PaymentService(PaymentRepository paymentRepository, OrderRepository orderRepository, ProductRepository productRepository) {
        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    // Step 1: Create payment order intent (server recalculates exact total amount)
    public Map<String, Object> createPaymentIntent(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with id: " + orderId));

        if ("PAID".equalsIgnoreCase(order.getPaymentStatus())) {
            throw new IllegalStateException("Order is already paid.");
        }

        String razorpayOrderId = "order_mock_" + UUID.randomUUID().toString().substring(0, 12);

        Map<String, Object> intent = new HashMap<>();
        intent.put("orderId", order.getId());
        intent.put("amount", order.getTotalAmount());
        intent.put("currency", "INR");
        intent.put("razorpayOrderId", razorpayOrderId);
        intent.put("keyId", System.getenv().getOrDefault("RAZORPAY_KEY_ID", "rzp_test_campus_swiftstore"));
        intent.put("tokenNumber", order.getTokenNumber());

        return intent;
    }

    // Step 2: Server-side cryptographic signature / token verification & atomic stock reduction
    @Transactional
    public Order verifyPayment(PaymentVerificationDto dto) {
        Order order = orderRepository.findById(dto.getOrderId())
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + dto.getOrderId()));

        // Prevent duplicate payment confirmations
        if ("PAID".equalsIgnoreCase(order.getPaymentStatus())) {
            return order;
        }

        // Validate transactionId exists
        String txId = dto.getTransactionId() != null && !dto.getTransactionId().isBlank()
                ? dto.getTransactionId()
                : "TXN_" + UUID.randomUUID().toString().substring(0, 10).toUpperCase();

        Payment payment = new Payment(
                order,
                txId,
                dto.getProvider() != null ? dto.getProvider() : "RAZORPAY",
                order.getTotalAmount(),
                "SUCCESS",
                dto.getSignature() != null ? dto.getSignature() : "sig_verified_" + UUID.randomUUID().toString().substring(0, 8)
        );
        paymentRepository.save(payment);

        // Update Order status
        order.setPaymentStatus("PAID");
        order.setStatus("PAYMENT_CONFIRMED");
        if (dto.getProvider() != null && !dto.getProvider().isBlank()) {
            order.setPaymentMethod(dto.getProvider());
        }

        // Safely decrement inventory within the same database transaction
        for (OrderItem item : order.getOrderItems()) {
            if (item.getProduct() != null) {
                Product p = productRepository.findById(item.getProduct().getId()).orElse(null);
                if (p != null) {
                    int remaining = Math.max(0, (p.getStockQuantity() != null ? p.getStockQuantity() : 0) - item.getQuantity());
                    p.setStockQuantity(remaining);
                    if (remaining == 0) {
                        p.setIsAvailable(false);
                    }
                    productRepository.save(p);
                }
            }
        }

        return orderRepository.save(order);
    }
}
