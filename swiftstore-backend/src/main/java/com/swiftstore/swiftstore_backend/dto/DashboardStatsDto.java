package com.swiftstore.swiftstore_backend.dto;

import java.util.List;

public class DashboardStatsDto {
    private long totalOrdersToday;
    private long pendingOrders;
    private long preparingOrders;
    private long readyOrders;
    private long completedOrders;
    private double totalRevenueToday;
    private List<PopularProductDto> popularProducts;

    public DashboardStatsDto() {}

    public long getTotalOrdersToday() { return totalOrdersToday; }
    public void setTotalOrdersToday(long totalOrdersToday) { this.totalOrdersToday = totalOrdersToday; }

    public long getPendingOrders() { return pendingOrders; }
    public void setPendingOrders(long pendingOrders) { this.pendingOrders = pendingOrders; }

    public long getPreparingOrders() { return preparingOrders; }
    public void setPreparingOrders(long preparingOrders) { this.preparingOrders = preparingOrders; }

    public long getReadyOrders() { return readyOrders; }
    public void setReadyOrders(long readyOrders) { this.readyOrders = readyOrders; }

    public long getCompletedOrders() { return completedOrders; }
    public void setCompletedOrders(long completedOrders) { this.completedOrders = completedOrders; }

    public double getTotalRevenueToday() { return totalRevenueToday; }
    public void setTotalRevenueToday(double totalRevenueToday) { this.totalRevenueToday = totalRevenueToday; }

    public List<PopularProductDto> getPopularProducts() { return popularProducts; }
    public void setPopularProducts(List<PopularProductDto> popularProducts) { this.popularProducts = popularProducts; }

    public static class PopularProductDto {
        private String name;
        private Long count;
        private Double revenue;

        public PopularProductDto() {}
        public PopularProductDto(String name, Long count, Double revenue) {
            this.name = name;
            this.count = count;
            this.revenue = revenue;
        }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public Long getCount() { return count; }
        public void setCount(Long count) { this.count = count; }

        public Double getRevenue() { return revenue; }
        public void setRevenue(Double revenue) { this.revenue = revenue; }
    }
}
