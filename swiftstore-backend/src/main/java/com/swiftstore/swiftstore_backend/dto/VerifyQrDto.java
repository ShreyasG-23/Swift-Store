package com.swiftstore.swiftstore_backend.dto;

public class VerifyQrDto {
    private String qrSecretToken;
    private String tokenNumber;

    public VerifyQrDto() {}

    public String getQrSecretToken() { return qrSecretToken; }
    public void setQrSecretToken(String qrSecretToken) { this.qrSecretToken = qrSecretToken; }

    public String getTokenNumber() { return tokenNumber; }
    public void setTokenNumber(String tokenNumber) { this.tokenNumber = tokenNumber; }
}
