package com.swiftstore.swiftstore_backend.repository;

import com.swiftstore.swiftstore_backend.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserIdOrderByOrderDateDesc(Long userId);
    Optional<Order> findByQrSecretToken(String qrSecretToken);
    Optional<Order> findByTokenNumber(String tokenNumber);
    List<Order> findByStatus(String status);
    List<Order> findAllByOrderByOrderDateDesc();

    long countByStatus(String status);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.orderDate >= :startOfDay")
    long countOrdersToday(@Param("startOfDay") LocalDateTime startOfDay);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0.0) FROM Order o WHERE o.paymentStatus = 'PAID' AND o.orderDate >= :startOfDay")
    Double calculateRevenueToday(@Param("startOfDay") LocalDateTime startOfDay);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.transaction.annotation.Transactional
    @Query("UPDATE Order o SET o.breakSchedule = null WHERE o.breakSchedule.id = :breakId")
    void disassociateBreakSchedule(@Param("breakId") Long breakId);
}
