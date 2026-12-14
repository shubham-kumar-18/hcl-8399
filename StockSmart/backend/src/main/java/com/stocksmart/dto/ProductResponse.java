package com.stocksmart.dto;

import com.stocksmart.entity.Product;
import java.math.BigDecimal;

public record ProductResponse(
        Long id,
        String name,
        String sku,
        String description,
        BigDecimal sellingPrice,
        BigDecimal costPrice,
        String unit,
        BigDecimal reorderLevel,
        boolean active,
        Long categoryId,
        String categoryName) {
    public static ProductResponse from(Product product) {
        var category = product.getCategory();
        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getSku(),
                product.getDescription(),
                product.getSellingPrice(),
                product.getCostPrice(),
                product.getUnit(),
                product.getReorderLevel(),
                product.isActive(),
                category == null ? null : category.getId(),
                category == null ? null : category.getName());
    }
}
