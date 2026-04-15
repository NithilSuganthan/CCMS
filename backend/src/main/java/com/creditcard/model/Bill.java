package com.creditcard.model;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class Bill {
    private UUID id;
    private UUID cardId;
    private LocalDate billingPeriodStart;
    private LocalDate billingPeriodEnd;
    private BigDecimal totalAmount;
    private BigDecimal minimumDue;
    private LocalDate dueDate;
    private Boolean isPaid;
    private LocalDateTime generatedAt;
}
