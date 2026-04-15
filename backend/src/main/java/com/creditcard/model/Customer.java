package com.creditcard.model;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class Customer {
    private UUID id;
    private String name;
    private String email;
    private String phone;
    private String address;
    private Integer creditScore;
    private LocalDateTime createdAt;
    
    // For auth (if needed, adding password field not in schema initially, but we need it for login)
    // To keep it simple, we might just store a password hash if we implement full auth.
    private String password;
}
