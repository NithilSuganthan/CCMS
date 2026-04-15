package com.creditcard.controller;

import com.creditcard.model.CreditCard;
import com.creditcard.repository.CreditCardRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/cards")
public class CardController {

    @Autowired
    private CreditCardRepository creditCardRepository;

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<CreditCard>> getCustomerCards(@PathVariable UUID customerId) {
        return ResponseEntity.ok(creditCardRepository.findByCustomerId(customerId));
    }

    @PostMapping("/apply")
    public ResponseEntity<?> applyForCard(@RequestBody CreditCard card) {
        // Simple logic for card application
        card.setCardNumber(generateRandomCardNumber());
        if (card.getCreditLimit() == null) card.setCreditLimit(new BigDecimal("5000.00"));
        card.setCurrentBalance(BigDecimal.ZERO);
        card.setDueDate(LocalDate.now().plusDays(30));
        card.setStatus("ACTIVE");
        card.setExpiryDate(LocalDate.now().plusYears(4));
        card.setCvvHash(String.format("%03d", (int)(Math.random() * 1000))); // Basic mock
        
        creditCardRepository.save(card);
        return ResponseEntity.ok(card);
    }

    @PutMapping("/{id}/block")
    public ResponseEntity<?> blockCard(@PathVariable UUID id) {
        creditCardRepository.updateStatus(id, "BLOCKED");
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/unblock")
    public ResponseEntity<?> unblockCard(@PathVariable UUID id) {
        creditCardRepository.updateStatus(id, "ACTIVE");
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/limit")
    public ResponseEntity<?> getCardLimit(@PathVariable UUID id) {
        Optional<CreditCard> card = creditCardRepository.findById(id);
        if (card.isPresent()) {
            return ResponseEntity.ok(card.get().getCreditLimit());
        }
        return ResponseEntity.notFound().build();
    }

    private String generateRandomCardNumber() {
        StringBuilder sb = new StringBuilder();
        for(int i=0; i<16; i++) {
            sb.append((int)(Math.random() * 10));
        }
        return sb.toString();
    }
}
