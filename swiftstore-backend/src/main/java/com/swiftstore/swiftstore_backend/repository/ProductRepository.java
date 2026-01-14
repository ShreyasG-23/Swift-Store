package com.swiftstore.swiftstore_backend.repository;

import com.swiftstore.swiftstore_backend.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
    // add custom queries here later if needed
}
