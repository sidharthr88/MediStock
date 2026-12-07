package com.medistock.backend.service;

import com.medistock.backend.entity.Sale;
import com.medistock.backend.dto.CreateSaleRequest;
import com.medistock.backend.dto.SaleLineRequest;
import com.medistock.backend.entity.Batch;
import com.medistock.backend.entity.Medicine;
import com.medistock.backend.entity.User;
import com.medistock.backend.exception.BadRequestException;
import com.medistock.backend.repository.BatchRepository;
import com.medistock.backend.repository.SaleItemRepository;
import com.medistock.backend.repository.SaleRepository;
import com.medistock.backend.repository.UserRepository;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class SaleServiceTest {

    @Mock
    private BatchRepository batchRepository;

    @Mock
    private SaleRepository saleRepository;

    @Mock
    private SaleItemRepository saleItemRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private SaleService saleService;

    @BeforeEach
    void setUp() {
        SecurityContextHolder.getContext().setAuthentication(
            new UsernamePasswordAuthenticationToken(
                "pharmacist1",
                null,
                List.of()
            )
        );
        when(saleRepository.save(any(Sale.class)))
    .thenAnswer(invocation -> invocation.getArgument(0));
        when(userRepository.findByUsername("pharmacist1"))
            .thenReturn(Optional.of(mock(User.class)));
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private Batch createBatch(int initialQuantity) {

        AtomicInteger quantity = new AtomicInteger(initialQuantity);

        Medicine medicine = mock(Medicine.class);
        when(medicine.getUnitPrice()).thenReturn(
            new BigDecimal("3.00")
        );

        Batch batch = mock(Batch.class);

        when(batch.getQuantity()).thenAnswer(
            invocation -> quantity.get()
        );

        when(batch.getMedicine()).thenReturn(medicine);

        doAnswer(invocation -> {
            quantity.set(invocation.getArgument(0));
            return null;
        }).when(batch).setQuantity(anyInt());

        return batch;
    }

    private CreateSaleRequest createRequest(int quantity) {

        SaleLineRequest line = new SaleLineRequest();
        line.setMedicineId(1L);
        line.setQuantity(quantity);

        CreateSaleRequest request = new CreateSaleRequest();
        request.setItems(List.of(line));

        return request;
    }

    @Test
    void shouldDeductStockUsingFefoOrder() {

        Batch earliestBatch = createBatch(10);
        Batch laterBatch = createBatch(100);

        when(batchRepository.findAvailableBatchesForUpdate(
            eq(1L), any(LocalDate.class)
        )).thenReturn(List.of(earliestBatch, laterBatch));

        saleService.createSale(createRequest(15));

        verify(earliestBatch).setQuantity(0);
        verify(laterBatch).setQuantity(95);

        verify(saleItemRepository, times(2))
            .save(any());
    }

    @Test
    void shouldRejectSaleWhenStockIsInsufficient() {

        Batch availableBatch = createBatch(5);

        when(batchRepository.findAvailableBatchesForUpdate(
            eq(1L), any(LocalDate.class)
        )).thenReturn(List.of(availableBatch));

        assertThrows(
            BadRequestException.class,
            () -> saleService.createSale(createRequest(10))
        );

        verify(availableBatch, never()).setQuantity(anyInt());
        verify(saleRepository, never()).save(any());
        verify(saleItemRepository, never()).save(any());
    }

    @Test
    void shouldRejectSaleWhenNoValidBatchesAreAvailable() {

        when(batchRepository.findAvailableBatchesForUpdate(
            eq(1L), any(LocalDate.class)
        )).thenReturn(List.of());

        assertThrows(
            BadRequestException.class,
            () -> saleService.createSale(createRequest(1))
        );

        verify(saleRepository, never()).save(any());
        verify(saleItemRepository, never()).save(any());
    }
}
