package com.creditcard.controller;

import com.creditcard.model.Bill;
import com.creditcard.repository.BillRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/bills")
public class BillController {

    @Autowired
    private BillRepository billRepository;

    @GetMapping("/card/{cardId}")
    public ResponseEntity<List<Bill>> getBills(@PathVariable UUID cardId) {
        return ResponseEntity.ok(billRepository.findByCardId(cardId));
    }

    @PostMapping("/pay/{billId}")
    public ResponseEntity<?> payBill(@PathVariable UUID billId) {
        billRepository.payBill(billId);
        return ResponseEntity.ok().build();
    }
}
