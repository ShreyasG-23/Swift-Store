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
@CrossOrigin(origins = "http://localhost:5173")
public class ProductController {

    private final ProductService service;
    private static final String UPLOAD_DIR = "uploads/";

    public ProductController(ProductService service) {
        this.service = service;
    }

    // ✅ Image Upload Endpoint
    @PostMapping("/upload")
    @PreAuthorize("hasAuthority('ADMIN')")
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

    // ✅ Public: Get all products
    @GetMapping
    public List<Product> getAll() {
        return service.findAll();
    }

    // ✅ Add new product
    @PreAuthorize("hasAuthority('ADMIN')")
    @PostMapping("/add")
    public ResponseEntity<?> addProduct(@RequestBody Product product) {
        Product saved = service.save(product);
        return ResponseEntity.ok(Map.of("message", "Product added successfully!", "product", saved));
    }

    // ✅ Delete product
    @PreAuthorize("hasAuthority('ADMIN')")
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        return service.findById(id)
                .map(p -> {
                    service.deleteById(id);
                    return ResponseEntity.ok(Map.of("message", "Product deleted successfully!"));
                })
                .orElse(ResponseEntity.status(404).body(Map.of("error", "Product not found")));
    }
    @PutMapping("/update/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Product updated) {

        return service.findById(id).map(product -> {

            product.setName(updated.getName());
            product.setPrice(updated.getPrice());
            product.setDescription(updated.getDescription());
            product.setImageUrl(updated.getImageUrl());

            Product saved = service.save(product);

            return ResponseEntity.ok(Map.of("message", "Product updated", "product", saved));

        }).orElse(ResponseEntity.status(404).body(Map.of("error", "Product not found")));
    }

}
