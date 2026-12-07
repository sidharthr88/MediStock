package com.medistock.backend.repository;

import com.medistock.backend.entity.SaleItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SaleItemRepository extends JpaRepository<SaleItem, Long> {

    List<SaleItem> findBySaleIdIn(List<Long> saleIds);
    List<SaleItem> findBySaleId(Long saleId);
}
