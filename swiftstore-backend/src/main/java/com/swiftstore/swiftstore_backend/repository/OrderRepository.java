package com.swiftstore.swiftstore_backend.repository;

import com.swiftstore.swiftstore_backend.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    // find by user id (because we use a relational mapping)
    List<Order> findByUserId(Long userId);
}
