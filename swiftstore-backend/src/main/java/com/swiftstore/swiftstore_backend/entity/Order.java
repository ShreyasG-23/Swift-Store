package com.swiftstore.swiftstore_backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 🟢 Fix: Ignore Hibernate proxy fields during JSON serialization
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "password"})
    private User user;

    private Double totalAmount;
    private String status = "Processing";
    private LocalDateTime orderDate = LocalDateTime.now();

    @Column(columnDefinition = "TEXT")
    private String itemsJson;

    @Transient
    private List<OrderItem> items;

    // Constructors
    public Order() {}
    public Order(User user, Double totalAmount, String status, List<OrderItem> items) {
        this.user = user;
        this.totalAmount = totalAmount;
        this.status = status;
        this.items = items;
    }

    // Getters & setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Double getTotalAmount() { return totalAmount; }
    public void setTotalAmount(Double totalAmount) { this.totalAmount = totalAmount; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getOrderDate() { return orderDate; }
    public void setOrderDate(LocalDateTime orderDate) { this.orderDate = orderDate; }

    public String getItemsJson() { return itemsJson; }
    public void setItemsJson(String itemsJson) { this.itemsJson = itemsJson; }

    public List<OrderItem> getItems() { return items; }
    public void setItems(List<OrderItem> items) { this.items = items; }

    public static class OrderItem {
        private Long id;
        private String name;
        private Double price;
        private Integer qty;

        public OrderItem() {}
        public OrderItem(Long id, String name, Double price, Integer qty) {
            this.id = id;
            this.name = name;
            this.price = price;
            this.qty = qty;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public Double getPrice() { return price; }
        public void setPrice(Double price) { this.price = price; }
        public Integer getQty() { return qty; }
        public void setQty(Integer qty) { this.qty = qty; }
    }
}
