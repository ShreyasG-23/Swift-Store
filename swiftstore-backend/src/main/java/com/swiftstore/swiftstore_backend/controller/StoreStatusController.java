package com.swiftstore.swiftstore_backend.controller;

import com.swiftstore.swiftstore_backend.service.StoreStatusService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/store")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class StoreStatusController {

    private final StoreStatusService storeStatusService;

    public StoreStatusController(StoreStatusService storeStatusService) {
        this.storeStatusService = storeStatusService;
    }

    // Public: get canteen open/closed availability
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getStatus() {
        return ResponseEntity.ok(storeStatusService.getStatus());
    }

    // Shopkeeper: Toggle canteen open/close status
    @PutMapping("/toggle")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'SHOPKEEPER')")
    public ResponseEntity<Map<String, Object>> toggleStatus(@RequestBody(required = false) Map<String, Object> payload) {
        if (payload != null && payload.containsKey("isOpen")) {
            boolean open = Boolean.parseBoolean(payload.get("isOpen").toString());
            storeStatusService.setStoreOpen(open);
            if (payload.containsKey("message") && payload.get("message") != null) {
                storeStatusService.setStatusMessage(payload.get("message").toString());
            }
        } else {
            storeStatusService.setStoreOpen(!storeStatusService.isStoreOpen());
        }
        return ResponseEntity.ok(storeStatusService.getStatus());
    }
}
