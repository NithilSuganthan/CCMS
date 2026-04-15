package com.creditcard.model;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class Transaction {
    private UUID id;
    private UUID cardId;
    private BigDecimal amount;
    private String merchantName;
    private String category;
    private String transactionType;
    private String status;
    private LocalDateTime transactionDate;
    private String description;
}
