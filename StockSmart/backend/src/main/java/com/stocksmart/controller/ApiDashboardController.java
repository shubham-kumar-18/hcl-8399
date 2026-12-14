package com.stocksmart.controller;

import com.stocksmart.dto.DashboardResponse;
import com.stocksmart.entity.OrderStatus;
import com.stocksmart.repository.CustomerOrderRepository;
import com.stocksmart.repository.LocationRepository;
import com.stocksmart.repository.ProductRepository;
import com.stocksmart.service.InventoryService;
import com.stocksmart.util.CurrentWorkspace;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class ApiDashboardController {
    private final CurrentWorkspace workspace;
    private final ProductRepository products;
    private final LocationRepository locations;
    private final InventoryService inventory;
    private final CustomerOrderRepository orders;

    public ApiDashboardController(
            CurrentWorkspace workspace,
            ProductRepository products,
            LocationRepository locations,
            InventoryService inventory,
            CustomerOrderRepository orders) {
        this.workspace = workspace;
        this.products = products;
        this.locations = locations;
        this.inventory = inventory;
        this.orders = orders;
    }

    @GetMapping
    public DashboardResponse dashboard(Authentication authentication) {
        var user = workspace.user(authentication);
        Long organizationId = user.getOrganization().getId();

        return new DashboardResponse(
                user.getFullName(),
                user.getOrganization().getName(),
                products.countByOrganization_IdAndActiveTrue(organizationId),
                locations.countByOrganization_Id(organizationId),
                inventory.totalUnits(organizationId),
                inventory.lowStockCount(organizationId),
                inventory.outOfStockCount(organizationId),
                orders.countByOrganization_IdAndStatusIn(
                        organizationId, List.of(OrderStatus.DRAFT, OrderStatus.CONFIRMED)));
    }
}
