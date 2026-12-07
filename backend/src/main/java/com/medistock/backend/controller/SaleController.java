package com.medistock.backend.controller;

import com.medistock.backend.dto.CreateSaleRequest;
import com.medistock.backend.dto.SaleResponse;
import com.medistock.backend.service.SaleService;
import com.medistock.backend.dto.DailySalesSummaryResponse;
import jakarta.validation.Valid;
import com.medistock.backend.dto.InvoiceResponse;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sales")
public class SaleController {

    private final SaleService saleService;

    public SaleController(SaleService saleService) {
        this.saleService = saleService;
    }

    @PostMapping
    public ResponseEntity<SaleResponse> createSale(
        @Valid @RequestBody CreateSaleRequest request
    ) {
        SaleResponse response = saleService.createSale(request);

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(response);
    }
    
    @GetMapping("/summary/daily")
    public ResponseEntity<DailySalesSummaryResponse> getDailySalesSummary() {
        return ResponseEntity.ok(
            saleService.getDailySalesSummary()
        );
    }
    @GetMapping("/{id}")
    public ResponseEntity<InvoiceResponse> getInvoice(
        @PathVariable Long id
    ) {
        return ResponseEntity.ok(
            saleService.getInvoice(id)
        );
    }
}