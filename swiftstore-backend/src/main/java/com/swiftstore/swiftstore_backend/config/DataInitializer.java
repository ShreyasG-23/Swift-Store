package com.swiftstore.swiftstore_backend.config;

import com.swiftstore.swiftstore_backend.entity.User;
import com.swiftstore.swiftstore_backend.repository.OrderItemRepository;
import com.swiftstore.swiftstore_backend.repository.OrderRepository;
import com.swiftstore.swiftstore_backend.repository.PaymentRepository;
import com.swiftstore.swiftstore_backend.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataInitializer {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PaymentRepository paymentRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.reset-users-on-startup:true}")
    private boolean resetUsersOnStartup;

    public DataInitializer(UserRepository userRepository,
                           OrderRepository orderRepository,
                           OrderItemRepository orderItemRepository,
                           PaymentRepository paymentRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.paymentRepository = paymentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostConstruct
    @Transactional
    public void init() {
        if (resetUsersOnStartup) {
            resetAllUsers();
        } else {
            seedDefaultUsersIfMissing();
        }
    }

    @Transactional
    public void resetAllUsers() {
        System.out.println("🔄 Clearing all previous users to start completely fresh...");
        try {
            paymentRepository.deleteAll();
            orderItemRepository.deleteAll();
            orderRepository.deleteAll();
            userRepository.deleteAll();
            System.out.println("🧹 Successfully cleared old test orders, payments, and users.");
        } catch (Exception e) {
            System.err.println("Note during user cleanup: " + e.getMessage());
        }

        seedDefaultUsers();
    }

    public void seedDefaultUsers() {
        // 1. Fresh Student Account
        User student = new User();
        student.setName("Aryan Sharma");
        student.setEmail("student@swiftstore.com");
        student.setPassword(passwordEncoder.encode("student123"));
        student.setRole("STUDENT");
        userRepository.save(student);
        System.out.println("✅ Seeded fresh default student: student@swiftstore.com (password: student123)");

        // 2. Fresh Shopkeeper / Admin Account
        User admin = new User();
        admin.setName("Campus Canteen Manager");
        admin.setEmail("admin@swiftstore.com");
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setRole("SHOPKEEPER");
        userRepository.save(admin);
        System.out.println("✅ Seeded fresh default shopkeeper: admin@swiftstore.com (password: admin123)");
    }

    public void seedDefaultUsersIfMissing() {
        if (userRepository.findByEmail("student@swiftstore.com").isEmpty()) {
            User student = new User();
            student.setName("Aryan Sharma");
            student.setEmail("student@swiftstore.com");
            student.setPassword(passwordEncoder.encode("student123"));
            student.setRole("STUDENT");
            userRepository.save(student);
        }
        if (userRepository.findByEmail("admin@swiftstore.com").isEmpty()) {
            User admin = new User();
            admin.setName("Campus Canteen Manager");
            admin.setEmail("admin@swiftstore.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole("SHOPKEEPER");
            userRepository.save(admin);
        }
    }
}
