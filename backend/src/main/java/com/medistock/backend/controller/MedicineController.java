package com.medistock.backend.controller;

import com.medistock.backend.entity.Medicine;
import com.medistock.backend.service.MedicineService;
import com.medistock.backend.repository.BatchRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.medistock.backend.repository.MedicineRepository;

import java.util.List;

@RestController
@RequestMapping("/api/medicines")
public class MedicineController {

    private final MedicineService medicineService;

    public MedicineController(MedicineService medicineService) {
        this.medicineService = medicineService;
    }

    @PostMapping
    public ResponseEntity<Medicine> addMedicine(@RequestBody Medicine medicine) {
        Medicine savedMedicine = medicineService.addMedicine(medicine);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedMedicine);
    }

    @GetMapping
    public ResponseEntity<List<Medicine>> getAllMedicines() {
        return ResponseEntity.ok(medicineService.getAllMedicines());
    }

   @GetMapping("/search")
public ResponseEntity<List<MedicineRepository.MedicineStock>> searchMedicines(
        @RequestParam String name) {
    return ResponseEntity.ok(medicineService.searchMedicinesWithStock(name));
}
    @PutMapping("/{id}")
    public ResponseEntity<Medicine> updateMedicine(
            @PathVariable Long id,
            @RequestBody Medicine medicine) {

        Medicine updatedMedicine = medicineService.updateMedicine(id, medicine);

        return ResponseEntity.ok(updatedMedicine);
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMedicine(@PathVariable Long id) {
        medicineService.deleteMedicine(id);
        return ResponseEntity.noContent().build();
    }
    @GetMapping("/low-stock")
    public ResponseEntity<List<BatchRepository.LowStockMedicine>> getLowStockMedicines() {
        return ResponseEntity.ok(medicineService.getLowStockMedicines());
    }
}
