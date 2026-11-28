package com.swiftstore.swiftstore_backend.controller;

import com.swiftstore.swiftstore_backend.entity.Product;
import com.swiftstore.swiftstore_backend.service.ProductService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class ProductController {

    private final ProductService service;
    private static final String UPLOAD_DIR = "uploads/";

    public ProductController(ProductService service) {
        this.service = service;
    }

    // Image Upload Endpoint
    @PostMapping("/upload")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'SHOPKEEPER')")
    public ResponseEntity<?> uploadImage(@RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "File is empty"));
            }

            File uploadDir = new File(UPLOAD_DIR);
            if (!uploadDir.exists()) uploadDir.mkdirs();

            String filename = System.currentTimeMillis() + "_" + StringUtils.cleanPath(file.getOriginalFilename());
            Path filepath = Paths.get(UPLOAD_DIR, filename);
            Files.copy(file.getInputStream(), filepath, StandardCopyOption.REPLACE_EXISTING);

            String imageUrl = "http://localhost:8080/" + UPLOAD_DIR + filename;
            return ResponseEntity.ok(Map.of("imageUrl", imageUrl));

        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Upload failed", "details", e.getMessage()));
        }
    }

    // Public: Get all products or filter by category
    @GetMapping
    public List<Product> getAll(@RequestParam(required = false) String category) {
        if (category != null && !category.equalsIgnoreCase("All")) {
            return service.findByCategory(category);
        }
        return service.findAll();
    }

    // Add new product with category, stock, and prep time
    @PreAuthorize("hasAnyAuthority('ADMIN', 'SHOPKEEPER')")
    @PostMapping("/add")
    public ResponseEntity<?> addProduct(@RequestBody Product product) {
        Product saved = service.save(product);
        return ResponseEntity.ok(Map.of("message", "Product added to menu successfully!", "product", saved));
    }

    // Delete product cleanly without Foreign Key constraints
    @PreAuthorize("hasAnyAuthority('ADMIN', 'SHOPKEEPER')")
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try {
            service.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Product deleted successfully from canteen menu!"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to delete product: " + e.getMessage()));
        }
    }

    // Update product details, price, category, stock, or availability
    @PutMapping("/update/{id}")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'SHOPKEEPER')")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Product updated) {
        return service.findById(id).map(product -> {
            product.setName(updated.getName());
            product.setPrice(updated.getPrice());
            product.setDescription(updated.getDescription());
            product.setImageUrl(updated.getImageUrl());
            if (updated.getCategory() != null) product.setCategory(updated.getCategory());
            if (updated.getStockQuantity() != null) product.setStockQuantity(updated.getStockQuantity());
            if (updated.getIsAvailable() != null) product.setIsAvailable(updated.getIsAvailable());
            if (updated.getPrepTimeMinutes() != null) product.setPrepTimeMinutes(updated.getPrepTimeMinutes());

            Product saved = service.save(product);
            return ResponseEntity.ok(Map.of("message", "Product updated", "product", saved));
        }).orElse(ResponseEntity.status(404).body(Map.of("error", "Product not found")));
    }

    // Shopkeeper updates stock count
    @PutMapping("/{id}/stock")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'SHOPKEEPER')")
    public ResponseEntity<?> updateStock(@PathVariable Long id, @RequestBody Map<String, Integer> body) {
        Integer stock = body.get("stockQuantity");
        if (stock == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "stockQuantity is required"));
        }
        try {
            Product updated = service.updateStock(id, stock);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Shopkeeper toggles item availability (In Stock / Sold Out)
    @PutMapping("/{id}/toggle-availability")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'SHOPKEEPER')")
    public ResponseEntity<?> toggleAvailability(@PathVariable Long id) {
        try {
            Product updated = service.toggleAvailability(id);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
