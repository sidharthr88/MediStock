package com.medistock.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public class CreateSaleRequest {

    @NotEmpty(message = "A bill must contain at least one item")
    @Valid
    private List<SaleLineRequest> items;

    public CreateSaleRequest() {
    }

    public List<SaleLineRequest> getItems() {
        return items;
    }

    public void setItems(List<SaleLineRequest> items) {
        this.items = items;
    }
}
