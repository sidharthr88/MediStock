package com.medistock.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class SaleResponse {

    private Long saleId;
    private BigDecimal totalAmount;
    private LocalDateTime createdAt;

    public SaleResponse(
        Long saleId,
        BigDecimal totalAmount,
        LocalDateTime createdAt
    ) {
        this.saleId = saleId;
        this.totalAmount = totalAmount;
        this.createdAt = createdAt;
    }

    public Long getSaleId() {
        return saleId;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}