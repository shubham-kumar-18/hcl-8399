package com.stocksmart.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoryForm(
        @NotBlank(message = "Enter a category name.")
        @Size(max = 80, message = "Category names may contain at most 80 characters.")
                String name) {}
