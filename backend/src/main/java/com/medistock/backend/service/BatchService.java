package com.medistock.backend.service;

import com.medistock.backend.exception.BadRequestException;
import java.time.LocalDate;
import com.medistock.backend.entity.Batch;
import com.medistock.backend.entity.Medicine;
import com.medistock.backend.entity.Supplier;
import com.medistock.backend.exception.NotFoundException;
import com.medistock.backend.repository.BatchRepository;
import com.medistock.backend.repository.MedicineRepository;
import com.medistock.backend.repository.SupplierRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BatchService {

    private final BatchRepository batchRepository;
    private final MedicineRepository medicineRepository;
    private final SupplierRepository supplierRepository;

    public BatchService(
            BatchRepository batchRepository,
            MedicineRepository medicineRepository,
            SupplierRepository supplierRepository) {
        this.batchRepository = batchRepository;
        this.medicineRepository = medicineRepository;
        this.supplierRepository = supplierRepository;
    }

    public Batch addBatch(Batch batch) {

        Medicine medicine = medicineRepository.findById(batch.getMedicine().getId())
            .orElseThrow(() -> new NotFoundException("Medicine not found"));

        Supplier supplier = supplierRepository.findById(batch.getSupplier().getId())
            .orElseThrow(() -> new NotFoundException("Supplier not found"));

        batch.setMedicine(medicine);
        batch.setSupplier(supplier);

        return batchRepository.save(batch);
    }

    public List<Batch> getAllBatches() {
        return batchRepository.findAll();
    }

    public List<Batch> getExpiringBatches(int days) {
        if (days != 30 && days != 60 && days != 90) {
            throw new BadRequestException("Days must be 30, 60 or 90");
        }

        LocalDate today = LocalDate.now();
        LocalDate endDate = today.plusDays(days);

        return batchRepository.findByExpiryDateBetweenAndQuantityGreaterThan(
            today,
            endDate,
            0
        );
    }

    public List<Batch> getExpiredBatches() {
        LocalDate today = LocalDate.now();

        return batchRepository.findByExpiryDateBeforeAndQuantityGreaterThan(
            today,
            0
        );
    }
}