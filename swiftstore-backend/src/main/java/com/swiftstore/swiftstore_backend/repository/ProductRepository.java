package com.swiftstore.swiftstore_backend.repository;

import com.swiftstore.swiftstore_backend.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByCategoryIgnoreCase(String category);
    List<Product> findByIsAvailableTrue();
}
