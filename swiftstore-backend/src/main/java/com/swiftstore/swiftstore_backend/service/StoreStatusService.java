package com.swiftstore.swiftstore_backend.service;

import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class StoreStatusService {

    private boolean isOpen = true;
    private String statusMessage = "Canteen is OPEN for Morning & Lunch Break Pre-Orders!";

    public boolean isStoreOpen() {
        return isOpen;
    }

    public void setStoreOpen(boolean open) {
        this.isOpen = open;
        if (!open) {
            this.statusMessage = "Canteen is currently CLOSED by the shopkeeper. Pre-orders are paused.";
        } else {
            this.statusMessage = "Canteen is OPEN for Morning & Lunch Break Pre-Orders!";
        }
    }

    public String getStatusMessage() {
        return statusMessage;
    }

    public void setStatusMessage(String message) {
        this.statusMessage = message;
    }

    public Map<String, Object> getStatus() {
        Map<String, Object> map = new HashMap<>();
        map.put("isOpen", isOpen);
        map.put("message", statusMessage);
        return map;
    }
}
