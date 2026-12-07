package com.medistock.backend.repository;

import org.springframework.data.jpa.repository.EntityGraph;
import com.medistock.backend.entity.Batch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import java.time.LocalDate;
import java.util.List;

public interface BatchRepository extends JpaRepository<Batch, Long> {
        @Override
        @EntityGraph(attributePaths = {"medicine", "supplier"})
        List<Batch> findAll();
       @EntityGraph(attributePaths = {"medicine", "supplier"})
        List<Batch> findByExpiryDateBetweenAndQuantityGreaterThan(
            LocalDate startDate,
            LocalDate endDate,
            Integer quantity
        );

        @EntityGraph(attributePaths = {"medicine", "supplier"})
        List<Batch> findByExpiryDateBeforeAndQuantityGreaterThan(
            LocalDate today,
            Integer quantity
        );
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT b FROM Batch b
        WHERE b.medicine.id = :medicineId
          AND b.quantity > 0
          AND b.expiryDate >= :today
        ORDER BY b.expiryDate ASC, b.id ASC
    """)
    List<Batch> findAvailableBatchesForUpdate(
        @Param("medicineId") Long medicineId,
        @Param("today") LocalDate today
    );
    boolean existsByMedicineId(Long medicineId);
        @Query("""
        SELECT
            m.id AS medicineId,
            m.name AS medicineName,
            m.lowStockThreshold AS lowStockThreshold,
            COALESCE(SUM(b.quantity), 0) AS availableQuantity
        FROM Medicine m
        LEFT JOIN Batch b
            ON b.medicine = m
            AND b.expiryDate >= :today
            AND b.quantity > 0
        GROUP BY m.id, m.name, m.lowStockThreshold
        HAVING COALESCE(SUM(b.quantity), 0) < m.lowStockThreshold
    """)
    List<LowStockMedicine> findLowStockMedicines(
        @Param("today") LocalDate today
    );

    interface LowStockMedicine {
        Long getMedicineId();
        String getMedicineName();
        Integer getLowStockThreshold();
        Long getAvailableQuantity();
    }
}
