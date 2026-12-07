package com.medistock.backend.dto;

import java.math.BigDecimal;

public class DailySalesSummaryResponse {

    private long totalBills;
    private long totalUnitsSold;
    private BigDecimal totalRevenue;

    public DailySalesSummaryResponse(
        long totalBills,
        long totalUnitsSold,
        BigDecimal totalRevenue
    ) {
        this.totalBills = totalBills;
        this.totalUnitsSold = totalUnitsSold;
        this.totalRevenue = totalRevenue;
    }

    public long getTotalBills() {
        return totalBills;
    }

    public long getTotalUnitsSold() {
        return totalUnitsSold;
    }

    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }
}

