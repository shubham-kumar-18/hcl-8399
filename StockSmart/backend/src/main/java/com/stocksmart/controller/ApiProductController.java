package com.stocksmart.controller;

import com.stocksmart.dto.CategoryForm;
import com.stocksmart.dto.CategoryResponse;
import com.stocksmart.dto.ProductForm;
import com.stocksmart.dto.ProductResponse;
import com.stocksmart.service.ProductService;
import com.stocksmart.util.CurrentWorkspace;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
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
public class ApiProductController {
    private final ProductService products;
    private final CurrentWorkspace workspace;

    public ApiProductController(ProductService products, CurrentWorkspace workspace) {
        this.products = products;
        this.workspace = workspace;
    }

    @GetMapping("/products")
    public List<ProductResponse> products(
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "all") String status,
            Authentication authentication) {
        Long organizationId = workspace.organizationId(authentication);
        return products.search(organizationId, query, status).stream()
                .map(ProductResponse::from)
                .toList();
    }

    @GetMapping("/products/{id}")
    public ProductResponse product(@PathVariable Long id, Authentication authentication) {
        return ProductResponse.from(products.get(workspace.organizationId(authentication), id));
    }

    @PostMapping("/products")
    public ResponseEntity<ProductResponse> createProduct(
            @Valid @RequestBody ProductForm form, Authentication authentication) {
        var product = products.save(workspace.organizationId(authentication), null, form);
        return ResponseEntity.status(HttpStatus.CREATED).body(ProductResponse.from(product));
    }

    @PutMapping("/products/{id}")
    public ProductResponse updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductForm form,
            Authentication authentication) {
        return ProductResponse.from(
                products.save(workspace.organizationId(authentication), id, form));
    }

    @GetMapping("/categories")
    public List<CategoryResponse> categories(Authentication authentication) {
        return products.categories(workspace.organizationId(authentication)).stream()
                .map(CategoryResponse::from)
                .toList();
    }

    @PostMapping("/categories")
    public ResponseEntity<Void> createCategory(
            @Valid @RequestBody CategoryForm form, Authentication authentication) {
        products.addCategory(workspace.organizationId(authentication), form.name());
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }
}
