package com.creditcard.model;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class CreditCard {
    private UUID id;
    private UUID customerId;
    private String cardNumber;
    private String cardType;
    private BigDecimal creditLimit;
    private BigDecimal currentBalance;
    private LocalDate dueDate;
    private String status;
    private LocalDate expiryDate;
    private String cvvHash;
    private LocalDateTime createdAt;
}
