package com.medistock.backend.repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import com.medistock.backend.entity.Medicine;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MedicineRepository extends JpaRepository<Medicine, Long> {

    List<Medicine> findByNameContainingIgnoreCase(String name);
@Query("""
    SELECT
        m.id AS medicineId,
        m.name AS medicineName,
        m.manufacturer AS manufacturer,
        m.unit AS unit,
        m.unitPrice AS unitPrice,
        COALESCE(SUM(b.quantity), 0) AS availableQuantity
    FROM Medicine m
    LEFT JOIN Batch b
        ON b.medicine = m
        AND b.expiryDate >= :today
        AND b.quantity > 0
    WHERE LOWER(m.name) LIKE LOWER(CONCAT('%', :name, '%'))
    GROUP BY m.id, m.name, m.manufacturer, m.unit, m.unitPrice
""")
List<MedicineStock> searchMedicinesWithStock(
    @Param("name") String name,
    @Param("today") LocalDate today
);

interface MedicineStock {
    Long getMedicineId();
    String getMedicineName();
    String getManufacturer();
    String getUnit();
    java.math.BigDecimal getUnitPrice();
    Long getAvailableQuantity();
}
}