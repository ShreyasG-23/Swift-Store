package com.swiftstore.swiftstore_backend.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.swiftstore.swiftstore_backend.entity.Order;
import com.swiftstore.swiftstore_backend.entity.User;
import com.swiftstore.swiftstore_backend.repository.OrderRepository;
import com.swiftstore.swiftstore_backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ObjectMapper mapper = new ObjectMapper();

    public OrderService(OrderRepository orderRepository, UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
    }

    // 🟩 Create order
    public Order createOrder(String userEmail, Order order) {
        Optional<User> uOpt = userRepository.findByEmail(userEmail);
        if (uOpt.isEmpty()) {
            throw new IllegalArgumentException("User not found: " + userEmail);
        }

        order.setUser(uOpt.get());

        // Serialize item list into JSON column
        try {
            if (order.getItems() != null) {
                order.setItemsJson(mapper.writeValueAsString(order.getItems()));
            }
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to serialize order items", e);
        }

        return orderRepository.save(order);
    }

    // 🟦 Get orders for a specific user
    public List<Order> getOrdersForUser(String userEmail) {
        Optional<User> uOpt = userRepository.findByEmail(userEmail);
        if (uOpt.isEmpty()) return List.of();

        List<Order> orders = orderRepository.findByUserId(uOpt.get().getId());
        hydrateItems(orders);
        return orders;
    }

    // 🟨 Admin: get all orders
    public List<Order> getAllOrders() {
        List<Order> orders = orderRepository.findAll();
        hydrateItems(orders);
        return orders;
    }

    // 🟧 Admin: update order status
    public Order updateStatus(Long id, String status) {
        Order o = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with id: " + id));
        o.setStatus(status);
        return orderRepository.save(o);
    }

    // 🧩 Deserialize itemsJson back into List<OrderItem>
    private void hydrateItems(List<Order> orders) {
        for (Order o : orders) {
            if (o.getItemsJson() != null) {
                try {
                    List<Order.OrderItem> items = mapper.readValue(
                            o.getItemsJson(),
                            mapper.getTypeFactory().constructCollectionType(List.class, Order.OrderItem.class)
                    );
                    o.setItems(items);
                } catch (JsonProcessingException e) {
                    System.err.println("Failed to parse items for order ID " + o.getId());
                    e.printStackTrace();
                }
            }
        }
    }
}
