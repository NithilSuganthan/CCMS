package com.creditcard.controller;

import com.creditcard.model.Customer;
import com.creditcard.repository.CustomerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    @Autowired
    private CustomerRepository customerRepository;

    @GetMapping("/{id}")
    public ResponseEntity<?> getCustomer(@PathVariable UUID id) {
        Optional<Customer> customer = customerRepository.findById(id);
        if (customer.isPresent()) {
            // Do not return password hash
            Customer c = customer.get();
            c.setPassword(null);
            return ResponseEntity.ok(c);
        }
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCustomer(@PathVariable UUID id, @RequestBody Customer customerUpdates) {
        Optional<Customer> existingOpt = customerRepository.findById(id);
        if (existingOpt.isPresent()) {
            Customer existing = existingOpt.get();
            if (customerUpdates.getName() != null) existing.setName(customerUpdates.getName());
            if (customerUpdates.getPhone() != null) existing.setPhone(customerUpdates.getPhone());
            if (customerUpdates.getAddress() != null) existing.setAddress(customerUpdates.getAddress());
            
            customerRepository.update(existing);
            return ResponseEntity.ok(existing);
        }
        return ResponseEntity.notFound().build();
    }
}
