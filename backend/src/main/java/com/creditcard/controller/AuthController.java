package com.creditcard.controller;

import com.creditcard.dto.AuthResponse;
import com.creditcard.dto.LoginRequest;
import com.creditcard.dto.RegisterRequest;
import com.creditcard.model.Customer;
import com.creditcard.repository.CustomerRepository;
import com.creditcard.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        if (customerRepository.findByEmail(request.getEmail()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Email already exists");
        }

        Customer customer = new Customer();
        customer.setName(request.getName());
        customer.setEmail(request.getEmail());
        customer.setPhone(request.getPhone());
        customer.setAddress(request.getAddress());
        customer.setCreditScore(request.getCreditScore() != null ? request.getCreditScore() : 700);
        customer.setPassword(passwordEncoder.encode(request.getPassword()));

        customerRepository.save(customer);
        
        Optional<Customer> savedCustomer = customerRepository.findByEmail(request.getEmail());
        
        String token = jwtUtil.generateToken(request.getEmail());
        return ResponseEntity.ok(new AuthResponse(token, savedCustomer.get().getId(), savedCustomer.get().getEmail(), savedCustomer.get().getName()));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        Optional<Customer> optCustomer = customerRepository.findByEmail(request.getEmail());
        if (optCustomer.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials");
        }

        Customer customer = optCustomer.get();
        if (passwordEncoder.matches(request.getPassword(), customer.getPassword())) {
            String token = jwtUtil.generateToken(customer.getEmail());
            return ResponseEntity.ok(new AuthResponse(token, customer.getId(), customer.getEmail(), customer.getName()));
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials");
        }
    }
}
