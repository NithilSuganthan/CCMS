package com.creditcard.model;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class Reward {
    private UUID id;
    private UUID cardId;
    private Integer points;
    private String tier;
    private LocalDateTime lastUpdated;
}
