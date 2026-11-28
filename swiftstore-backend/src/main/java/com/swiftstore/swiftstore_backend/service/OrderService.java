package com.swiftstore.swiftstore_backend.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.swiftstore.swiftstore_backend.dto.CreateOrderDto;
import com.swiftstore.swiftstore_backend.dto.VerifyQrDto;
import com.swiftstore.swiftstore_backend.entity.BreakSchedule;
import com.swiftstore.swiftstore_backend.entity.Order;
import com.swiftstore.swiftstore_backend.entity.OrderItem;
import com.swiftstore.swiftstore_backend.entity.Product;
import com.swiftstore.swiftstore_backend.entity.User;
import com.swiftstore.swiftstore_backend.repository.BreakScheduleRepository;
import com.swiftstore.swiftstore_backend.repository.OrderRepository;
import com.swiftstore.swiftstore_backend.repository.ProductRepository;
import com.swiftstore.swiftstore_backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final BreakScheduleRepository breakScheduleRepository;
    private final StoreStatusService storeStatusService;
    private final ObjectMapper mapper = new ObjectMapper();

    public OrderService(OrderRepository orderRepository,
                        UserRepository userRepository,
                        ProductRepository productRepository,
                        BreakScheduleRepository breakScheduleRepository,
                        StoreStatusService storeStatusService) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.breakScheduleRepository = breakScheduleRepository;
        this.storeStatusService = storeStatusService;
    }

    // 🟩 Create a pre-order with server-side price calculation and token generation
    @Transactional
    public Order createOrder(String userEmail, CreateOrderDto dto) {
        if (!storeStatusService.isStoreOpen()) {
            throw new IllegalStateException("CANTEEN_CLOSED: " + storeStatusService.getStatusMessage());
        }

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + userEmail));

        BreakSchedule breakSchedule = null;
        if (dto.getBreakScheduleId() != null) {
            breakSchedule = breakScheduleRepository.findById(dto.getBreakScheduleId()).orElse(null);
        }
        if (breakSchedule == null) {
            // Assign default active break if not specified
            List<BreakSchedule> active = breakScheduleRepository.findByIsActiveTrueOrderByStartTimeAsc();
            if (!active.isEmpty()) {
                breakSchedule = active.get(0);
            }
        }

        Order order = new Order();
        order.setUser(user);
        order.setBreakSchedule(breakSchedule);
        order.setStatus("ORDER_PLACED");
        order.setPaymentStatus("PENDING");
        order.setPaymentMethod(dto.getPaymentMethod() != null ? dto.getPaymentMethod() : "UPI / GPay");
        order.setPickupSlot(dto.getPickupSlot() != null ? dto.getPickupSlot() : (breakSchedule != null ? breakSchedule.getName() + " (" + breakSchedule.getStartTime().toString().substring(0, 5) + " – " + breakSchedule.getEndTime().toString().substring(0, 5) + ")" : "Morning Break (10:50 – 11:10 AM)"));
        order.setNotes(dto.getNotes());
        order.setOrderDate(LocalDateTime.now());
        order.setQrSecretToken(UUID.randomUUID().toString());

        // Generate queue token (e.g. #TK-101)
        long count = orderRepository.count();
        order.setTokenNumber("#TK-" + (101 + (count % 900)));

        // Recalculate price strictly on the backend to prevent client-side tampering
        double total = 0.0;
        List<Map<String, Object>> itemSummaries = new ArrayList<>();

        if (dto.getItems() != null) {
            for (CreateOrderDto.ItemRequest req : dto.getItems()) {
                Product p = productRepository.findById(req.getProductId())
                        .orElseThrow(() -> new IllegalArgumentException("Product not found: " + req.getProductId()));

                int qty = req.getQuantity() != null && req.getQuantity() > 0 ? req.getQuantity() : 1;
                double unitPrice = p.getPrice();
                double subtotal = unitPrice * qty;
                total += subtotal;

                OrderItem oi = new OrderItem(order, p, p.getName(), qty, unitPrice);
                order.addOrderItem(oi);

                Map<String, Object> summary = new HashMap<>();
                summary.put("id", p.getId());
                summary.put("name", p.getName());
                summary.put("price", unitPrice);
                summary.put("qty", qty);
                summary.put("subtotal", subtotal);
                itemSummaries.add(summary);
            }
        }

        order.setTotalAmount(Math.round(total * 100.0) / 100.0);

        try {
            order.setItemsJson(mapper.writeValueAsString(itemSummaries));
        } catch (JsonProcessingException e) {
            order.setItemsJson("[]");
        }

        return orderRepository.save(order);
    }

    // 🟦 Get orders for a specific student
    public List<Order> getOrdersForUser(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userEmail));
        return orderRepository.findByUserIdOrderByOrderDateDesc(user.getId());
    }

    // 🟨 Get all orders for the canteen kitchen dispatch screen
    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByOrderDateDesc();
    }

    // 🟧 Get single order by ID
    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with id: " + id));
    }

    // 🟪 Update order lifecycle status (Accept -> Preparing -> Ready -> Collected)
    @Transactional
    public Order updateStatus(Long id, String newStatus) {
        Order order = getOrderById(id);
        order.setStatus(newStatus.toUpperCase());
        if ("COLLECTED".equalsIgnoreCase(newStatus) || "DELIVERED".equalsIgnoreCase(newStatus)) {
            order.setStatus("DELIVERED");
            order.setCollectedAt(LocalDateTime.now());
        }
        return orderRepository.save(order);
    }

    // 🛡️ Shopkeeper QR / Token Counter Verification
    @Transactional
    public Order verifyAndCollectOrder(VerifyQrDto dto) {
        Optional<Order> orderOpt;
        if (dto.getQrSecretToken() != null && !dto.getQrSecretToken().isBlank()) {
            orderOpt = orderRepository.findByQrSecretToken(dto.getQrSecretToken().trim());
        } else if (dto.getTokenNumber() != null && !dto.getTokenNumber().isBlank()) {
            String token = dto.getTokenNumber().trim();
            if (!token.startsWith("#")) token = "#" + token;
            orderOpt = orderRepository.findByTokenNumber(token);
        } else {
            throw new IllegalArgumentException("Either qrSecretToken or tokenNumber must be provided.");
        }

        Order order = orderOpt.orElseThrow(() -> new IllegalArgumentException("No order found matching the provided QR or token."));

        // Rule 1: Must be paid
        if (!"PAID".equalsIgnoreCase(order.getPaymentStatus())) {
            throw new IllegalStateException("UNPAID_ORDER: Order " + order.getTokenNumber() + " has not been paid! Payment status is " + order.getPaymentStatus());
        }

        // Rule 2: Cannot collect twice
        if ("COLLECTED".equalsIgnoreCase(order.getStatus()) || "DELIVERED".equalsIgnoreCase(order.getStatus())) {
            throw new IllegalStateException("ALREADY_COLLECTED: Order " + order.getTokenNumber() + " was already collected on " + order.getCollectedAt());
        }

        // Handover is valid! Transition atomically to DELIVERED
        order.setStatus("DELIVERED");
        order.setCollectedAt(LocalDateTime.now());
        return orderRepository.save(order);
    }
}
