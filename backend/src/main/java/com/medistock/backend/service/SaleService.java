package com.medistock.backend.service;

import com.medistock.backend.dto.CreateSaleRequest;
import com.medistock.backend.dto.SaleLineRequest;
import com.medistock.backend.dto.SaleResponse;
import com.medistock.backend.entity.Batch;
import com.medistock.backend.entity.Sale;
import com.medistock.backend.entity.SaleItem;
import com.medistock.backend.entity.User;
import com.medistock.backend.exception.BadRequestException;
import com.medistock.backend.exception.NotFoundException;
import com.medistock.backend.repository.BatchRepository;
import com.medistock.backend.repository.SaleItemRepository;
import com.medistock.backend.repository.SaleRepository;
import com.medistock.backend.repository.UserRepository;
import com.medistock.backend.dto.DailySalesSummaryResponse;
import java.time.LocalDateTime;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.medistock.backend.dto.InvoiceResponse;
import com.medistock.backend.dto.InvoiceItemResponse;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class SaleService {

    private final BatchRepository batchRepository;
    private final SaleRepository saleRepository;
    private final SaleItemRepository saleItemRepository;
    private final UserRepository userRepository;

    public SaleService(
        BatchRepository batchRepository,
        SaleRepository saleRepository,
        SaleItemRepository saleItemRepository,
        UserRepository userRepository
    ) {
        this.batchRepository = batchRepository;
        this.saleRepository = saleRepository;
        this.saleItemRepository = saleItemRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public SaleResponse createSale(CreateSaleRequest request) {

        // 1. Identify the logged-in pharmacist.
        String username = SecurityContextHolder
            .getContext()
            .getAuthentication()
            .getName();

        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new NotFoundException("User not found"));

        // 2. Prevent duplicate medicine lines in one bill.
        Set<Long> medicineIds = new HashSet<>();

        for (SaleLineRequest line : request.getItems()) {
            if (!medicineIds.add(line.getMedicineId())) {
                throw new BadRequestException(
                    "A medicine can appear only once in a bill"
                );
            }
        }

        LocalDate today = LocalDate.now();

        // 3. Find and lock eligible batches for every medicine.
        List<List<Batch>> batchesForLines = new ArrayList<>();

        // Check all stock before deducting anything.
        for (SaleLineRequest line : request.getItems()) {

            List<Batch> batches =
                batchRepository.findAvailableBatchesForUpdate(
                    line.getMedicineId(),
                    today
                );

            int availableQuantity = batches.stream()
                .mapToInt(Batch::getQuantity)
                .sum();

            if (availableQuantity < line.getQuantity()) {
                throw new BadRequestException(
                    "Insufficient valid stock for medicine ID: "
                    + line.getMedicineId()
                );
            }

            batchesForLines.add(batches);
        }

        // 4. Create the sale record.
        Sale sale = new Sale();
        sale.setUser(user);
        sale.setTotalAmount(BigDecimal.ZERO);
        sale = saleRepository.save(sale);

        BigDecimal totalAmount = BigDecimal.ZERO;

        // 5. Deduct stock in FEFO order and save sale items.
        for (int i = 0; i < request.getItems().size(); i++) {

            SaleLineRequest line = request.getItems().get(i);
            List<Batch> batches = batchesForLines.get(i);

            int remainingQuantity = line.getQuantity();

            for (Batch batch : batches) {

                if (remainingQuantity == 0) {
                    break;
                }

                int quantityToSell = Math.min(
                    remainingQuantity,
                    batch.getQuantity()
                );

                batch.setQuantity(
                    batch.getQuantity() - quantityToSell
                );

                BigDecimal unitPrice =
                    batch.getMedicine().getUnitPrice();

                BigDecimal subtotal = unitPrice.multiply(
                    BigDecimal.valueOf(quantityToSell)
                );

                SaleItem saleItem = new SaleItem();
                saleItem.setSale(sale);
                saleItem.setBatch(batch);
                saleItem.setQuantity(quantityToSell);
                saleItem.setUnitPrice(unitPrice);
                saleItem.setSubtotal(subtotal);

                saleItemRepository.save(saleItem);

                totalAmount = totalAmount.add(subtotal);
                remainingQuantity -= quantityToSell;
            }
        }

        // 6. Store the final bill amount.
        sale.setTotalAmount(totalAmount);
        saleRepository.save(sale);

        return new SaleResponse(
            sale.getId(),
            sale.getTotalAmount(),
            sale.getCreatedAt()
        );
    }
    @Transactional(readOnly = true)
    public DailySalesSummaryResponse getDailySalesSummary() {

        LocalDate today = LocalDate.now();

        LocalDateTime start = today.atStartOfDay();
        LocalDateTime end = today.plusDays(1).atStartOfDay();

        List<Sale> sales = saleRepository.findByCreatedAtBetween(
            start,
            end
        );

        List<Long> saleIds = sales.stream()
            .map(Sale::getId)
            .toList();

        List<SaleItem> saleItems = saleIds.isEmpty()
            ? List.of()
            : saleItemRepository.findBySaleIdIn(saleIds);

        long totalUnitsSold = saleItems.stream()
            .mapToLong(SaleItem::getQuantity)
            .sum();

        BigDecimal totalRevenue = sales.stream()
            .map(Sale::getTotalAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new DailySalesSummaryResponse(
            sales.size(),
            totalUnitsSold,
            totalRevenue
        );
    }

@Transactional(readOnly = true)
public InvoiceResponse getInvoice(Long saleId) {

    // Find the sale.
    Sale sale = saleRepository.findById(saleId)
        .orElseThrow(() ->
            new NotFoundException("Sale not found")
        );

    // Find all items belonging to this sale.
    List<SaleItem> saleItems =
        saleItemRepository.findBySaleId(saleId);

    // Convert database records into invoice item DTOs.
    List<InvoiceItemResponse> invoiceItems =
        saleItems.stream()
            .map(item -> new InvoiceItemResponse(
                item.getBatch().getMedicine().getName(),
                item.getBatch().getBatchNumber(),
                item.getQuantity(),
                item.getUnitPrice(),
                item.getSubtotal()
            ))
            .toList();

    // Return the complete invoice.
    return new InvoiceResponse(
        sale.getId(),
        sale.getUser().getUsername(),
        sale.getCreatedAt(),
        invoiceItems,
        sale.getTotalAmount()
    );
}

}
