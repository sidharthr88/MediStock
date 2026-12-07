
package com.medistock.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class InvoiceResponse {

    private Long saleId;
    private String pharmacistName;
    private LocalDateTime createdAt;
    private List<InvoiceItemResponse> items;
    private BigDecimal totalAmount;

    public InvoiceResponse(
        Long saleId,
        String pharmacistName,
        LocalDateTime createdAt,
        List<InvoiceItemResponse> items,
        BigDecimal totalAmount
    ) {
        this.saleId = saleId;
        this.pharmacistName = pharmacistName;
        this.createdAt = createdAt;
        this.items = items;
        this.totalAmount = totalAmount;
    }

    public Long getSaleId() {
        return saleId;
    }

    public String getPharmacistName() {
        return pharmacistName;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public List<InvoiceItemResponse> getItems() {
        return items;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }
}
