package com.swiftstore.swiftstore_backend.repository;

import com.swiftstore.swiftstore_backend.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    List<OrderItem> findByOrderId(Long orderId);

    @Modifying
    @Transactional
    @Query("UPDATE OrderItem oi SET oi.product = null WHERE oi.product.id = :productId")
    void disassociateProduct(@Param("productId") Long productId);

    @Query("SELECT oi.productName, SUM(oi.quantity), SUM(oi.subtotal) " +
           "FROM OrderItem oi GROUP BY oi.productName ORDER BY SUM(oi.quantity) DESC")
    List<Object[]> findPopularItems();
}
