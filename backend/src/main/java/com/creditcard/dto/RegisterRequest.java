package com.creditcard.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    private String name;
    private String email;
    private String phone;
    private String address;
    private Integer creditScore;
    private String password;
}
