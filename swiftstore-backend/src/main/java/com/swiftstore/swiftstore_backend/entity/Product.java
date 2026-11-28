package com.swiftstore.swiftstore_backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private Double price;

    private String imageUrl;

    // Canteen food category: Snacks, Beverages, Instant Noodles, Bakery, Meals, Other Items
    @Column(length = 100)
    private String category = "Snacks";

    // Live inventory count
    private Integer stockQuantity = 50;

    // Fast toggle for sold-out items
    private Boolean isAvailable = true;

    // Estimated preparation time in minutes
    private Integer prepTimeMinutes = 5;

    public Product() {}

    public Product(String name, String description, Double price, String imageUrl, String category, Integer stockQuantity) {
        this.name = name;
        this.description = description;
        this.price = price;
        this.imageUrl = imageUrl;
        this.category = category != null ? category : "Snacks";
        this.stockQuantity = stockQuantity != null ? stockQuantity : 50;
        this.isAvailable = true;
        this.prepTimeMinutes = 5;
    }

    // Getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public Integer getStockQuantity() { return stockQuantity; }
    public void setStockQuantity(Integer stockQuantity) {
        this.stockQuantity = stockQuantity;
        if (stockQuantity != null && stockQuantity <= 0) {
            this.isAvailable = false;
        }
    }

    public Boolean getIsAvailable() { return isAvailable; }
    public void setIsAvailable(Boolean isAvailable) { this.isAvailable = isAvailable; }

    public Integer getPrepTimeMinutes() { return prepTimeMinutes; }
    public void setPrepTimeMinutes(Integer prepTimeMinutes) { this.prepTimeMinutes = prepTimeMinutes; }
}
