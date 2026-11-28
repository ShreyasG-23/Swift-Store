package com.swiftstore.swiftstore_backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", unique = true, nullable = false)
    @JsonIgnore
    private Order order;

    @Column(unique = true, nullable = false)
    private String transactionId;

    private String provider = "RAZORPAY"; // RAZORPAY or CAMPUS_PAY

    private Double amount;

    private String status = "SUCCESS"; // SUCCESS, FAILED

    private String signature;

    private LocalDateTime createdAt = LocalDateTime.now();

    public Payment() {}

    public Payment(Order order, String transactionId, String provider, Double amount, String status, String signature) {
        this.order = order;
        this.transactionId = transactionId;
        this.provider = provider;
        this.amount = amount;
        this.status = status;
        this.signature = signature;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Order getOrder() { return order; }
    public void setOrder(Order order) { this.order = order; }

    public String getTransactionId() { return transactionId; }
    public void setTransactionId(String transactionId) { this.transactionId = transactionId; }

    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }

    public Double getAmount() { return amount; }
    public void setAmount(Double amount) { this.amount = amount; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getSignature() { return signature; }
    public void setSignature(String signature) { this.signature = signature; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
