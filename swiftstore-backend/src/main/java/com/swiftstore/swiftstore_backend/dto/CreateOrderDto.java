package com.swiftstore.swiftstore_backend.dto;

import java.util.List;

public class CreateOrderDto {
    private Long breakScheduleId;
    private String pickupSlot;
    private String paymentMethod;
    private String notes;
    private List<ItemRequest> items;

    public CreateOrderDto() {}

    public Long getBreakScheduleId() { return breakScheduleId; }
    public void setBreakScheduleId(Long breakScheduleId) { this.breakScheduleId = breakScheduleId; }

    public String getPickupSlot() { return pickupSlot; }
    public void setPickupSlot(String pickupSlot) { this.pickupSlot = pickupSlot; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public List<ItemRequest> getItems() { return items; }
    public void setItems(List<ItemRequest> items) { this.items = items; }

    public static class ItemRequest {
        private Long productId;
        private Integer quantity;

        public ItemRequest() {}
        public ItemRequest(Long productId, Integer quantity) {
            this.productId = productId;
            this.quantity = quantity;
        }

        public Long getProductId() { return productId; }
        public void setProductId(Long productId) { this.productId = productId; }

        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
    }
}
