package com.swiftstore.swiftstore_backend.service;

import com.swiftstore.swiftstore_backend.entity.Product;
import com.swiftstore.swiftstore_backend.repository.OrderItemRepository;
import com.swiftstore.swiftstore_backend.repository.ProductRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class ProductService {

    private final ProductRepository repository;
    private final OrderItemRepository orderItemRepository;

    public ProductService(ProductRepository repository, OrderItemRepository orderItemRepository) {
        this.repository = repository;
        this.orderItemRepository = orderItemRepository;
    }

    @PostConstruct
    public void initCanteenProducts() {
        if (repository.count() == 0) {
            List<Product> defaults = List.of(
                    new Product("Crispy Masala Samosa (2 pcs)", "Hot fried potato & peas samosa served with mint & tamarind chutney.", 30.0, "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500&q=80", "Snacks", 60),
                    new Product("Veg Paneer Kathi Roll", "Spiced cottage cheese, crunchy onions, and capsicum wrapped in a fresh paratha.", 70.0, "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=500&q=80", "Snacks", 40),
                    new Product("Classic Cheese Maggi", "Double tastemaker masala noodles topped with melted processed cheddar.", 45.0, "https://images.unsplash.com/photo-1612927601601-6638404737ce?w=500&q=80", "Instant Noodles", 50),
                    new Product("Peri-Peri Veg Puff", "Flaky multi-layered pastry filled with spicy seasoned vegetable medley.", 25.0, "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&q=80", "Bakery", 45),
                    new Product("Thick Frothy Cold Coffee", "Chilled milk, rich espresso blend and cocoa powder whipped to perfection.", 40.0, "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=500&q=80", "Beverages", 50),
                    new Product("Cutting Masala Chai", "Fresh brewed Assam tea infused with crushed ginger, cardamom, and cloves.", 15.0, "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=500&q=80", "Beverages", 80),
                    new Product("Mini Deluxe Thali", "2 Roti, Paneer Butter Masala, Dal Tadka, Jeera Rice, and Gulab Jamun.", 110.0, "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&q=80", "Meals", 35),
                    new Product("Double Choco Brownie", "Warm fudgy dark chocolate brownie with chocolate drizzle.", 50.0, "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&q=80", "Bakery", 30),
                    new Product("Chilled Lemon Mint Cooler", "Refreshing lemonade spiked with mint leaves and black salt.", 25.0, "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&q=80", "Beverages", 40)
            );
            repository.saveAll(defaults);
            System.out.println("✅ Seeded initial campus canteen menu items across food categories.");
        }
    }

    public List<Product> findAll() {
        return repository.findAll();
    }

    public List<Product> findByCategory(String category) {
        if (category == null || category.equalsIgnoreCase("All")) {
            return repository.findAll();
        }
        return repository.findByCategoryIgnoreCase(category);
    }

    public Optional<Product> findById(Long id) {
        return repository.findById(id);
    }

    public Product save(Product product) {
        return repository.save(product);
    }

    // Safely delete a product by first disassociating from any past order items to prevent Foreign Key errors
    @Transactional
    public void deleteById(Long id) {
        orderItemRepository.disassociateProduct(id);
        repository.deleteById(id);
    }

    // Shopkeeper updates stock directly
    @Transactional
    public Product updateStock(Long id, Integer newStock) {
        Product p = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));
        p.setStockQuantity(newStock);
        if (newStock != null && newStock <= 0) {
            p.setIsAvailable(false);
        } else if (newStock != null && newStock > 0) {
            p.setIsAvailable(true);
        }
        return repository.save(p);
    }

    // Shopkeeper toggles item availability directly
    @Transactional
    public Product toggleAvailability(Long id) {
        Product p = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));
        p.setIsAvailable(!Boolean.TRUE.equals(p.getIsAvailable()));
        return repository.save(p);
    }
}
