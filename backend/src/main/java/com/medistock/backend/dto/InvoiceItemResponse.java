
package com.medistock.backend.dto;

import java.math.BigDecimal;

public class InvoiceItemResponse {

    private String medicineName;
    private String batchNumber;
    private int quantity;
    private BigDecimal unitPrice;
    private BigDecimal subtotal;

    public InvoiceItemResponse(
        String medicineName,
        String batchNumber,
        int quantity,
        BigDecimal unitPrice,
        BigDecimal subtotal
    ) {
        this.medicineName = medicineName;
        this.batchNumber = batchNumber;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
        this.subtotal = subtotal;
    }

    public String getMedicineName() {
        return medicineName;
    }

    public String getBatchNumber() {
        return batchNumber;
    }

    public int getQuantity() {
        return quantity;
    }

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }

    public BigDecimal getSubtotal() {
        return subtotal;
    }
}
