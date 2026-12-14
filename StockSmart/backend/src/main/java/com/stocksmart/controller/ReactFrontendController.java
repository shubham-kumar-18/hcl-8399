package com.stocksmart.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@Controller
public class ReactFrontendController {
    @GetMapping("/")
    public String home() {
        return "redirect:/app/dashboard";
    }

    @GetMapping("/login")
    public String login() {
        return "redirect:/app/login";
    }

    @GetMapping("/register")
    public String register() {
        return "redirect:/app/register";
    }

    @GetMapping("/dashboard")
    public String dashboard() {
        return "redirect:/app/dashboard";
    }

    @GetMapping("/products")
    public String products() {
        return "redirect:/app/products";
    }

    @GetMapping("/products/new")
    public String newProduct() {
        return "redirect:/app/products/new";
    }

    @GetMapping("/products/{id}/edit")
    public String editProduct(@PathVariable Long id) {
        return "redirect:/app/products/" + id + "/edit";
    }

    @GetMapping({"/locations", "/locations/new", "/locations/{id}/edit"})
    public String locations() {
        return "redirect:/app/locations";
    }

    @GetMapping("/inventory")
    public String inventory() {
        return "redirect:/app/inventory";
    }

    @GetMapping({"/orders", "/orders/new"})
    public String orders() {
        return "redirect:/app/orders";
    }

    @GetMapping({"/suppliers", "/suppliers/new", "/suppliers/{id}", "/suppliers/{id}/edit"})
    public String suppliers() {
        return "redirect:/app/suppliers";
    }

    @GetMapping({"/purchase-orders", "/purchase-orders/new"})
    public String purchaseOrders() {
        return "redirect:/app/purchase-orders";
    }

    @GetMapping("/reports")
    public String reports() {
        return "redirect:/app/reports";
    }

    @GetMapping("/reports/inventory.csv")
    public String inventoryCsv() {
        return "redirect:/api/reports/inventory.csv";
    }

    @GetMapping({
        "/app",
        "/app/",
        "/app/login",
        "/app/register",
        "/app/dashboard",
        "/app/products",
        "/app/products/new",
        "/app/products/{id}/edit",
        "/app/locations",
        "/app/inventory",
        "/app/orders",
        "/app/suppliers",
        "/app/purchase-orders",
        "/app/reports"
    })
    public String application() {
        return "forward:/app/index.html";
    }
}
