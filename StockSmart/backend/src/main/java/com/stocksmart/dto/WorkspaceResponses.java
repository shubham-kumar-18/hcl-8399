package com.stocksmart.dto;

import com.stocksmart.entity.Inventory;
import com.stocksmart.entity.Location;
import com.stocksmart.entity.StockMovement;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public final class WorkspaceResponses {

    private WorkspaceResponses() {}

    public record LocationResponse(
            Long id,
            String name,
            String code,
            String address,
            Location.Type type,
            String contactInfo,
            boolean active) {
        public static LocationResponse from(Location location) {
            return new LocationResponse(
                    location.getId(),
                    location.getName(),
                    location.getCode(),
                    location.getAddress(),
                    location.getType(),
                    location.getContactInfo(),
                    location.isActive());
        }
    }

    public record InventoryRowResponse(
            Long id,
            Long productId,
            String productName,
            String sku,
            String unit,
            BigDecimal reorderLevel,
            BigDecimal costPrice,
            Long locationId,
            String locationName,
            BigDecimal quantity,
            BigDecimal reservedQuantity,
            BigDecimal availableQuantity) {
        public static InventoryRowResponse from(Inventory row) {
            return new InventoryRowResponse(
                    row.getId(),
                    row.getProduct().getId(),
                    row.getProduct().getName(),
                    row.getProduct().getSku(),
                    row.getProduct().getUnit(),
                    row.getProduct().getReorderLevel(),
                    row.getProduct().getCostPrice(),
                    row.getLocation().getId(),
                    row.getLocation().getName(),
                    row.getQuantity(),
                    row.getReservedQuantity(),
                    row.getAvailableQuantity());
        }
    }

    public record MovementResponse(
            Long id,
            String productName,
            String sku,
            String movementType,
            BigDecimal quantity,
            String sourceLocation,
            String destinationLocation,
            String reference,
            String reason,
            LocalDateTime createdAt) {
        public static MovementResponse from(StockMovement movement) {
            return new MovementResponse(
                    movement.getId(),
                    movement.getProduct().getName(),
                    movement.getProduct().getSku(),
                    movement.getMovementType().name(),
                    movement.getQuantity(),
                    movement.getSourceLocation() == null
                            ? null
                            : movement.getSourceLocation().getName(),
                    movement.getDestinationLocation() == null
                            ? null
                            : movement.getDestinationLocation().getName(),
                    movement.getReference(),
                    movement.getReason(),
                    movement.getCreatedAt());
        }
    }

    public record InventoryResponse(
            List<InventoryRowResponse> inventory,
            List<MovementResponse> movements,
            List<ProductResponse> products,
            List<LocationResponse> locations,
            BigDecimal totalUnits,
            long lowStockCount,
            long outOfStockCount) {}

    public record OrderItemResponse(
            String productName,
            String sku,
            BigDecimal quantity,
            BigDecimal unitPrice,
            BigDecimal lineTotal) {}

    public record OrderResponse(
            Long id,
            String orderNumber,
            String status,
            String locationName,
            BigDecimal subtotal,
            LocalDateTime createdAt,
            List<OrderItemResponse> items) {}

    public record SupplierResponse(
            Long id,
            String name,
            String contactPerson,
            String email,
            String phone,
            String address,
            String notes,
            boolean active) {}

    public record PurchaseOrderItemResponse(
            Long id,
            String productName,
            String sku,
            BigDecimal orderedQuantity,
            BigDecimal receivedQuantity,
            BigDecimal outstanding,
            BigDecimal unitCost,
            BigDecimal lineTotal) {}

    public record PurchaseOrderResponse(
            Long id,
            String orderNumber,
            String status,
            String supplierName,
            Long supplierId,
            String locationName,
            Long locationId,
            BigDecimal total,
            LocalDateTime createdAt,
            List<PurchaseOrderItemResponse> items) {}

    public record FastProductResponse(String name, BigDecimal quantity) {}

    public record ReportsResponse(
            BigDecimal valuation,
            long costedRecordCount,
            int fulfilledOrders,
            List<FastProductResponse> fastProducts,
            List<InventoryRowResponse> inventory,
            List<MovementResponse> movements,
            LocalDateTime from,
            LocalDateTime to,
            boolean dateError,
            boolean incompleteRange) {}
}
