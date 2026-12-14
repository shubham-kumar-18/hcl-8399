package com.stocksmart.dto;

import java.math.BigDecimal;

public record DashboardResponse(
        String userName,
        String organizationName,
        long activeProducts,
        long locationsCount,
        BigDecimal totalUnits,
        long lowStockCount,
        long outOfStockCount,
        long pendingOrders) {}
