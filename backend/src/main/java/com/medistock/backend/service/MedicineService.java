package com.medistock.backend.service;

import com.medistock.backend.entity.Medicine;
import com.medistock.backend.repository.MedicineRepository;
import com.medistock.backend.repository.BatchRepository;
import com.medistock.backend.exception.NotFoundException;
import com.medistock.backend.exception.BadRequestException;
import org.springframework.stereotype.Service;
import java.time.LocalDate;

import java.util.List;

@Service
public class MedicineService {

    private final MedicineRepository medicineRepository;
    private final BatchRepository batchRepository;

    public MedicineService(
            MedicineRepository medicineRepository,
            BatchRepository batchRepository) {
        this.medicineRepository = medicineRepository;
        this.batchRepository = batchRepository;
    }

    public Medicine addMedicine(Medicine medicine) {
        return medicineRepository.save(medicine);
    }

    public List<Medicine> getAllMedicines() {
        return medicineRepository.findAll();
    }

    public List<Medicine> searchMedicines(String name) {
        return medicineRepository.findByNameContainingIgnoreCase(name);
    }

    public List<MedicineRepository.MedicineStock> searchMedicinesWithStock(String name) {
        return medicineRepository.searchMedicinesWithStock(name, LocalDate.now());
    }
    
    public List<BatchRepository.LowStockMedicine> getLowStockMedicines() {
        return batchRepository.findLowStockMedicines(LocalDate.now());
    }

    public Medicine updateMedicine(Long id, Medicine updatedMedicine) {
        Medicine existingMedicine = medicineRepository.findById(id)
            .orElseThrow(() -> new NotFoundException("Medicine not found"));

        existingMedicine.setName(updatedMedicine.getName());
        existingMedicine.setManufacturer(updatedMedicine.getManufacturer());
        existingMedicine.setUnit(updatedMedicine.getUnit());
        existingMedicine.setUnitPrice(updatedMedicine.getUnitPrice());
        existingMedicine.setLowStockThreshold(updatedMedicine.getLowStockThreshold());

        return medicineRepository.save(existingMedicine);
    }
    public void deleteMedicine(Long id) {
    Medicine medicine = medicineRepository.findById(id)
        .orElseThrow(() -> new NotFoundException("Medicine not found"));

    if (batchRepository.existsByMedicineId(id)) {
        throw new BadRequestException(
            "Cannot delete medicine because batches are associated with it"
        );
    }

    medicineRepository.delete(medicine);
}
}
