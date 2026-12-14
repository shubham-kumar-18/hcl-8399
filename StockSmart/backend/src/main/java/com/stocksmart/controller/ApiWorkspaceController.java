package com.stocksmart.controller;

import com.stocksmart.dto.GoodsReceiptForm;
import com.stocksmart.dto.LocationForm;
import com.stocksmart.dto.OrderForm;
import com.stocksmart.dto.ProductResponse;
import com.stocksmart.dto.PurchaseOrderForm;
import com.stocksmart.dto.StockOperationForm;
import com.stocksmart.dto.SupplierForm;
import com.stocksmart.dto.WorkspaceResponses.FastProductResponse;
import com.stocksmart.dto.WorkspaceResponses.InventoryResponse;
import com.stocksmart.dto.WorkspaceResponses.InventoryRowResponse;
import com.stocksmart.dto.WorkspaceResponses.LocationResponse;
import com.stocksmart.dto.WorkspaceResponses.MovementResponse;
import com.stocksmart.dto.WorkspaceResponses.OrderItemResponse;
import com.stocksmart.dto.WorkspaceResponses.OrderResponse;
import com.stocksmart.dto.WorkspaceResponses.PurchaseOrderItemResponse;
import com.stocksmart.dto.WorkspaceResponses.PurchaseOrderResponse;
import com.stocksmart.dto.WorkspaceResponses.ReportsResponse;
import com.stocksmart.dto.WorkspaceResponses.SupplierResponse;
import com.stocksmart.entity.OrderItem;
import com.stocksmart.entity.OrderStatus;
import com.stocksmart.repository.PurchaseOrderRepository;
import com.stocksmart.repository.StockMovementRepository;
import com.stocksmart.service.InventoryService;
import com.stocksmart.service.LocationService;
import com.stocksmart.service.OrderService;
import com.stocksmart.service.PurchasingService;
import com.stocksmart.service.SupplierService;
import com.stocksmart.util.CurrentWorkspace;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ApiWorkspaceController {

    private final CurrentWorkspace workspace;
    private final LocationService locations;
    private final InventoryService inventory;
    private final OrderService orders;
    private final SupplierService suppliers;
    private final PurchasingService purchasing;
    private final PurchaseOrderRepository purchaseOrders;
    private final StockMovementRepository movements;

    public ApiWorkspaceController(
            CurrentWorkspace workspace,
            LocationService locations,
            InventoryService inventory,
            OrderService orders,
            SupplierService suppliers,
            PurchasingService purchasing,
            PurchaseOrderRepository purchaseOrders,
            StockMovementRepository movements) {
        this.workspace = workspace;
        this.locations = locations;
        this.inventory = inventory;
        this.orders = orders;
        this.suppliers = suppliers;
        this.purchasing = purchasing;
        this.purchaseOrders = purchaseOrders;
        this.movements = movements;
    }

    @GetMapping("/locations")
    @Transactional(readOnly = true)
    public List<LocationResponse> locations(Authentication authentication) {
        Long organizationId = workspace.organizationId(authentication);
        return locations.all(organizationId).stream().map(LocationResponse::from).toList();
    }

    @PostMapping("/locations")
    public ResponseEntity<Void> createLocation(
            @Valid @RequestBody LocationForm form, Authentication authentication) {
        locations.save(workspace.organizationId(authentication), null, form);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @PutMapping("/locations/{id}")
    public void updateLocation(
            @PathVariable Long id,
            @Valid @RequestBody LocationForm form,
            Authentication authentication) {
        locations.save(workspace.organizationId(authentication), id, form);
    }

    @GetMapping("/inventory")
    @Transactional(readOnly = true)
    public InventoryResponse inventory(Authentication authentication) {
        Long organizationId = workspace.organizationId(authentication);
        return new InventoryResponse(
                inventory.all(organizationId).stream().map(InventoryRowResponse::from).toList(),
                inventory.recent(organizationId).stream().map(MovementResponse::from).toList(),
                inventory.activeProducts(organizationId).stream().map(ProductResponse::from).toList(),
                inventory.activeLocations(organizationId).stream()
                        .map(LocationResponse::from)
                        .toList(),
                inventory.totalUnits(organizationId),
                inventory.lowStockCount(organizationId),
                inventory.outOfStockCount(organizationId));
    }

    @PostMapping("/inventory/opening")
    public ResponseEntity<Void> opening(
            @Valid @RequestBody StockOperationForm form, Authentication authentication) {
        inventory.opening(workspace.organizationId(authentication), workspace.user(authentication).getId(), form);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/inventory/receipts")
    public ResponseEntity<Void> receipt(
            @Valid @RequestBody StockOperationForm form, Authentication authentication) {
        inventory.receive(workspace.organizationId(authentication), workspace.user(authentication).getId(), form);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/inventory/adjustments/in")
    public ResponseEntity<Void> adjustmentIn(
            @Valid @RequestBody StockOperationForm form, Authentication authentication) {
        inventory.adjust(workspace.organizationId(authentication), workspace.user(authentication).getId(), form, true);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/inventory/adjustments/out")
    public ResponseEntity<Void> adjustmentOut(
            @Valid @RequestBody StockOperationForm form, Authentication authentication) {
        inventory.adjust(
                workspace.organizationId(authentication),
                workspace.user(authentication).getId(),
                form,
                false);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/inventory/transfers")
    public ResponseEntity<Void> transfer(
            @Valid @RequestBody StockOperationForm form, Authentication authentication) {
        inventory.transfer(workspace.organizationId(authentication), workspace.user(authentication).getId(), form);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/orders")
    @Transactional(readOnly = true)
    public List<OrderResponse> orders(Authentication authentication) {
        return orders.all(workspace.organizationId(authentication)).stream()
                .map(ApiWorkspaceController::orderResponse)
                .toList();
    }

    @PostMapping("/orders")
    public ResponseEntity<Void> createOrder(
            @Valid @RequestBody OrderForm form, Authentication authentication) {
        orders.create(
                workspace.organizationId(authentication), workspace.user(authentication).getId(), form);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @PostMapping("/orders/{id}/{action:confirm|fulfill|cancel}")
    public ResponseEntity<Void> updateOrder(
            @PathVariable Long id,
            @PathVariable String action,
            Authentication authentication) {
        Long organizationId = workspace.organizationId(authentication);
        switch (action) {
            case "confirm" -> orders.confirm(organizationId, id);
            case "fulfill" -> orders.fulfill(organizationId, workspace.user(authentication).getId(), id);
            case "cancel" -> orders.cancel(organizationId, id);
            default -> throw new IllegalArgumentException("Unknown order action.");
        }
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/suppliers")
    @Transactional(readOnly = true)
    public List<SupplierResponse> suppliers(
            @RequestParam(required = false) String query, Authentication authentication) {
        return suppliers.search(workspace.organizationId(authentication), query).stream()
                .map(ApiWorkspaceController::supplierResponse)
                .toList();
    }

    @GetMapping("/suppliers/{id}")
    @Transactional(readOnly = true)
    public Map<String, Object> supplierDetails(
            @PathVariable Long id, Authentication authentication) {
        Long organizationId = workspace.organizationId(authentication);
        var supplier = suppliers.get(organizationId, id);
        var history =
                purchaseOrders
                        .findAllByOrganization_IdAndSupplier_IdOrderByCreatedAtDesc(organizationId, id)
                        .stream()
                        .map(ApiWorkspaceController::purchaseOrderResponse)
                        .toList();
        return Map.of("supplier", supplierResponse(supplier), "purchaseOrders", history);
    }

    @PostMapping("/suppliers")
    public ResponseEntity<Void> createSupplier(
            @Valid @RequestBody SupplierForm form, Authentication authentication) {
        suppliers.save(workspace.organizationId(authentication), null, form);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @PutMapping("/suppliers/{id}")
    public void updateSupplier(
            @PathVariable Long id,
            @Valid @RequestBody SupplierForm form,
            Authentication authentication) {
        suppliers.save(workspace.organizationId(authentication), id, form);
    }

    @GetMapping("/purchase-orders")
    @Transactional(readOnly = true)
    public Map<String, Object> purchaseOrders(Authentication authentication) {
        Long organizationId = workspace.organizationId(authentication);
        return Map.of(
                "purchaseOrders",
                purchasing.all(organizationId).stream()
                        .map(ApiWorkspaceController::purchaseOrderResponse)
                        .toList(),
                "suppliers",
                suppliers.active(organizationId).stream()
                        .map(ApiWorkspaceController::supplierResponse)
                        .toList(),
                "products",
                inventory.activeProducts(organizationId).stream().map(ProductResponse::from).toList(),
                "locations",
                inventory.activeLocations(organizationId).stream()
                        .map(LocationResponse::from)
                        .toList());
    }

    @PostMapping("/purchase-orders")
    public ResponseEntity<Void> createPurchaseOrder(
            @Valid @RequestBody PurchaseOrderForm form, Authentication authentication) {
        purchasing.create(
                workspace.organizationId(authentication), workspace.user(authentication).getId(), form);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @PostMapping("/purchase-orders/{id}/{action:place|cancel}")
    public ResponseEntity<Void> updatePurchaseOrder(
            @PathVariable Long id,
            @PathVariable String action,
            Authentication authentication) {
        Long organizationId = workspace.organizationId(authentication);
        if (action.equals("place")) {
            purchasing.place(organizationId, id);
        } else {
            purchasing.cancel(organizationId, id);
        }
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/purchase-orders/{id}/receipts")
    public ResponseEntity<Void> receivePurchaseOrder(
            @PathVariable Long id,
            @Valid @RequestBody GoodsReceiptForm form,
            Authentication authentication) {
        purchasing.receive(
                workspace.organizationId(authentication), workspace.user(authentication).getId(), id, form);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/reports")
    @Transactional(readOnly = true)
    public ReportsResponse reports(
            @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to,
            Authentication authentication) {
        Long organizationId = workspace.organizationId(authentication);
        var inventoryRows = inventory.all(organizationId);
        var fulfilledOrders =
                orders.all(organizationId).stream()
                        .filter(order -> order.getStatus() == OrderStatus.FULFILLED)
                        .toList();
        BigDecimal valuation =
                inventoryRows.stream()
                        .filter(row -> row.getProduct().getCostPrice() != null)
                        .map(row -> row.getQuantity().multiply(row.getProduct().getCostPrice()))
                        .reduce(BigDecimal.ZERO, BigDecimal::add);
        var fastProducts =
                fulfilledOrders.stream()
                        .flatMap(order -> order.getItems().stream())
                        .collect(
                                Collectors.groupingBy(
                                        item -> item.getProductName() + " · " + item.getSku(),
                                        Collectors.reducing(
                                                BigDecimal.ZERO,
                                                OrderItem::getQuantity,
                                                BigDecimal::add)))
                        .entrySet()
                        .stream()
                        .sorted(Map.Entry.<String, BigDecimal>comparingByValue().reversed())
                        .limit(10)
                        .map(entry -> new FastProductResponse(entry.getKey(), entry.getValue()))
                        .toList();
        boolean incompleteRange = (from == null) != (to == null);
        boolean invalidRange = from != null && to != null && to.isBefore(from);
        var movementRows =
                from != null && to != null && !invalidRange
                        ? movements.findAllByOrganization_IdAndCreatedAtBetweenOrderByCreatedAtDesc(
                                organizationId, from.atStartOfDay(), to.plusDays(1).atStartOfDay())
                        : movements.recent(organizationId, PageRequest.of(0, 100));
        return new ReportsResponse(
                valuation,
                inventoryRows.stream()
                        .filter(row -> row.getProduct().getCostPrice() != null)
                        .count(),
                fulfilledOrders.size(),
                fastProducts,
                inventoryRows.stream().map(InventoryRowResponse::from).toList(),
                movementRows.stream().map(MovementResponse::from).toList(),
                from == null ? null : from.atStartOfDay(),
                to == null ? null : to.atStartOfDay(),
                invalidRange,
                incompleteRange);
    }

    @GetMapping("/reports/inventory.csv")
    @Transactional(readOnly = true)
    public ResponseEntity<byte[]> inventoryCsv(Authentication authentication) {
        var rows = inventory.all(workspace.organizationId(authentication));
        StringBuilder csv =
                new StringBuilder(
                        "Product,SKU,Location,On hand,Reserved,Available,Unit,Reorder level,"
                                + "Cost price,Inventory value\r\n");
        for (var row : rows) {
            var product = row.getProduct();
            BigDecimal cost = product.getCostPrice();
            csv.append(csvCell(product.getName()))
                    .append(',')
                    .append(csvCell(product.getSku()))
                    .append(',')
                    .append(csvCell(row.getLocation().getName()))
                    .append(',')
                    .append(row.getQuantity())
                    .append(',')
                    .append(row.getReservedQuantity())
                    .append(',')
                    .append(row.getAvailableQuantity())
                    .append(',')
                    .append(csvCell(product.getUnit()))
                    .append(',')
                    .append(product.getReorderLevel())
                    .append(',')
                    .append(cost == null ? "" : cost)
                    .append(',')
                    .append(cost == null ? "" : row.getQuantity().multiply(cost))
                    .append("\r\n");
        }
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=stocksmart-inventory.csv")
                .body(csv.toString().getBytes(StandardCharsets.UTF_8));
    }

    private String csvCell(String value) {
        String cell = value == null ? "" : value;
        if (!cell.isEmpty() && "=+-@".indexOf(cell.charAt(0)) >= 0) {
            cell = "'" + cell;
        }
        return "\"" + cell.replace("\"", "\"\"") + "\"";
    }

    private static OrderResponse orderResponse(com.stocksmart.entity.CustomerOrder order) {
        return new OrderResponse(
                order.getId(),
                order.getOrderNumber(),
                order.getStatus().name(),
                order.getLocation().getName(),
                order.getSubtotal(),
                order.getCreatedAt(),
                order.getItems().stream()
                        .map(
                                item ->
                                        new OrderItemResponse(
                                                item.getProductName(),
                                                item.getSku(),
                                                item.getQuantity(),
                                                item.getUnitPrice(),
                                                item.getLineTotal()))
                        .toList());
    }

    private static SupplierResponse supplierResponse(com.stocksmart.entity.Supplier supplier) {
        return new SupplierResponse(
                supplier.getId(),
                supplier.getName(),
                supplier.getContactPerson(),
                supplier.getEmail(),
                supplier.getPhone(),
                supplier.getAddress(),
                supplier.getNotes(),
                supplier.isActive());
    }

    private static PurchaseOrderResponse purchaseOrderResponse(
            com.stocksmart.entity.PurchaseOrder order) {
        return new PurchaseOrderResponse(
                order.getId(),
                order.getOrderNumber(),
                order.getStatus().name(),
                order.getSupplier().getName(),
                order.getSupplier().getId(),
                order.getLocation().getName(),
                order.getLocation().getId(),
                order.getTotal(),
                order.getCreatedAt(),
                order.getItems().stream()
                        .map(
                                item ->
                                        new PurchaseOrderItemResponse(
                                                item.getId(),
                                                item.getProductName(),
                                                item.getSku(),
                                                item.getOrderedQuantity(),
                                                item.getReceivedQuantity(),
                                                item.getOutstanding(),
                                                item.getUnitCost(),
                                                item.getLineTotal()))
                        .toList());
    }
}
