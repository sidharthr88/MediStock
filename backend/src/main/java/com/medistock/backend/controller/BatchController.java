package com.medistock.backend.controller;

import com.medistock.backend.entity.Batch;
import com.medistock.backend.service.BatchService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/batches")
public class BatchController {

    private final BatchService batchService;

    public BatchController(BatchService batchService) {
        this.batchService = batchService;
    }

    @PostMapping
    public ResponseEntity<Batch> addBatch(@RequestBody Batch batch) {
        Batch savedBatch = batchService.addBatch(batch);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedBatch);
    }

    @GetMapping
    public ResponseEntity<List<Batch>> getAllBatches() {
        return ResponseEntity.ok(batchService.getAllBatches());
    }
    @GetMapping("/expiring")
    public ResponseEntity<List<Batch>> getExpiringBatches(
            @RequestParam int days) {
        return ResponseEntity.ok(batchService.getExpiringBatches(days));
    }

    @GetMapping("/expired")
    public ResponseEntity<List<Batch>> getExpiredBatches() {
        return ResponseEntity.ok(batchService.getExpiredBatches());
    }
}