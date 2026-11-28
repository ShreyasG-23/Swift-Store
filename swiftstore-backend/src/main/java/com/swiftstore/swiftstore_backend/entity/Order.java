package com.swiftstore.swiftstore_backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // High-visibility queue token number (e.g. #TK-101)
    @Column(length = 32)
    private String tokenNumber;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "password"})
    private User user;

    // The campus break scheduled for this pickup
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "break_schedule_id")
    private BreakSchedule breakSchedule;

    private Double totalAmount;

    // Lifecycle status: ORDER_PLACED -> PAYMENT_CONFIRMED -> PREPARING -> READY_FOR_PICKUP -> COLLECTED
    @Column(nullable = false)
    private String status = "ORDER_PLACED";

    // Payment status: PENDING, PAID, FAILED
    @Column(nullable = false)
    private String paymentStatus = "PENDING";

    // Payment mode: UPI / Google Pay, Student ID Wallet, Card, Cash
    private String paymentMethod = "UPI";

    // Scheduled Break Slot name for express kitchen display
    private String pickupSlot = "Morning Break (10:50 – 11:10 AM)";

    private LocalDateTime orderDate = LocalDateTime.now();

    // Secure, tamper-proof UUID token encoded into student's digital receipt QR code
    @Column(unique = true, nullable = false, length = 64)
    private String qrSecretToken = UUID.randomUUID().toString();

    // When the order was scanned and handed over at the canteen counter
    private LocalDateTime collectedAt;

    private String notes;

    @Column(columnDefinition = "TEXT")
    private String itemsJson;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<OrderItem> orderItems = new ArrayList<>();

    public Order() {
        this.qrSecretToken = UUID.randomUUID().toString();
        this.orderDate = LocalDateTime.now();
    }

    public Order(User user, BreakSchedule breakSchedule, Double totalAmount, String status, String paymentStatus) {
        this();
        this.user = user;
        this.breakSchedule = breakSchedule;
        this.totalAmount = totalAmount;
        this.status = status;
        this.paymentStatus = paymentStatus;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTokenNumber() { return tokenNumber; }
    public void setTokenNumber(String tokenNumber) { this.tokenNumber = tokenNumber; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public BreakSchedule getBreakSchedule() { return breakSchedule; }
    public void setBreakSchedule(BreakSchedule breakSchedule) { this.breakSchedule = breakSchedule; }

    public Double getTotalAmount() { return totalAmount; }
    public void setTotalAmount(Double totalAmount) { this.totalAmount = totalAmount; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getPickupSlot() { return pickupSlot; }
    public void setPickupSlot(String pickupSlot) { this.pickupSlot = pickupSlot; }

    public LocalDateTime getOrderDate() { return orderDate; }
    public void setOrderDate(LocalDateTime orderDate) { this.orderDate = orderDate; }

    public String getQrSecretToken() { return qrSecretToken; }
    public void setQrSecretToken(String qrSecretToken) { this.qrSecretToken = qrSecretToken; }

    public LocalDateTime getCollectedAt() { return collectedAt; }
    public void setCollectedAt(LocalDateTime collectedAt) { this.collectedAt = collectedAt; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getItemsJson() { return itemsJson; }
    public void setItemsJson(String itemsJson) { this.itemsJson = itemsJson; }

    public List<OrderItem> getOrderItems() { return orderItems; }
    public void setOrderItems(List<OrderItem> orderItems) { this.orderItems = orderItems; }

    public void addOrderItem(OrderItem item) {
        orderItems.add(item);
        item.setOrder(this);
    }
}
