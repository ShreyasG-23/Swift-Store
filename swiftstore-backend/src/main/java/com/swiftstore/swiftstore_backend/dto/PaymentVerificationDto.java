package com.swiftstore.swiftstore_backend.dto;

public class PaymentVerificationDto {
    private Long orderId;
    private String transactionId;
    private String signature;
    private String provider = "RAZORPAY";

    public PaymentVerificationDto() {}

    public Long getOrderId() { return orderId; }
    public void setOrderId(Long orderId) { this.orderId = orderId; }

    public String getTransactionId() { return transactionId; }
    public void setTransactionId(String transactionId) { this.transactionId = transactionId; }

    public String getSignature() { return signature; }
    public void setSignature(String signature) { this.signature = signature; }

    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }
}
