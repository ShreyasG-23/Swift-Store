package com.swiftstore.swiftstore_backend.service;

import com.swiftstore.swiftstore_backend.dto.DashboardStatsDto;
import com.swiftstore.swiftstore_backend.repository.OrderItemRepository;
import com.swiftstore.swiftstore_backend.repository.OrderRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class DashboardService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;

    public DashboardService(OrderRepository orderRepository, OrderItemRepository orderItemRepository) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
    }

    public DashboardStatsDto getLiveStats() {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();

        DashboardStatsDto stats = new DashboardStatsDto();
        stats.setTotalOrdersToday(orderRepository.countOrdersToday(startOfDay));
        stats.setTotalRevenueToday(orderRepository.calculateRevenueToday(startOfDay));

        stats.setPendingOrders(orderRepository.countByStatus("ORDER_PLACED") + orderRepository.countByStatus("PAYMENT_CONFIRMED"));
        stats.setPreparingOrders(orderRepository.countByStatus("PREPARING"));
        stats.setReadyOrders(orderRepository.countByStatus("READY_FOR_PICKUP"));
        stats.setCompletedOrders(orderRepository.countByStatus("COLLECTED"));

        // Popular products
        List<Object[]> popularRaw = orderItemRepository.findPopularItems();
        List<DashboardStatsDto.PopularProductDto> popular = new ArrayList<>();
        for (int i = 0; i < Math.min(5, popularRaw.size()); i++) {
            Object[] row = popularRaw.get(i);
            String name = (String) row[0];
            Long count = ((Number) row[1]).longValue();
            Double rev = ((Number) row[2]).doubleValue();
            popular.add(new DashboardStatsDto.PopularProductDto(name, count, rev));
        }
        stats.setPopularProducts(popular);

        return stats;
    }
}
