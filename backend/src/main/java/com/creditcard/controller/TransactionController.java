package com.creditcard.controller;

import com.creditcard.model.Transaction;
import com.creditcard.repository.CreditCardRepository;
import com.creditcard.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private CreditCardRepository creditCardRepository;

    @GetMapping("/card/{cardId}")
    public ResponseEntity<List<Transaction>> getTransactions(@PathVariable UUID cardId) {
        return ResponseEntity.ok(transactionRepository.findByCardId(cardId));
    }

    @PostMapping("/new")
    public ResponseEntity<?> newTransaction(@RequestBody Transaction transaction) {
        transaction.setStatus("SUCCESS");
        transactionRepository.save(transaction);
        
        // Update balance
        if ("DEBIT".equalsIgnoreCase(transaction.getTransactionType())) {
            creditCardRepository.updateBalance(transaction.getCardId(), transaction.getAmount());
        } else if ("CREDIT".equalsIgnoreCase(transaction.getTransactionType())) {
            creditCardRepository.updateBalance(transaction.getCardId(), transaction.getAmount().negate());
        }
        
        return ResponseEntity.ok().build();
    }

    @GetMapping("/card/{cardId}/summary")
    public ResponseEntity<?> getSummary(@PathVariable UUID cardId) {
        List<Transaction> txs = transactionRepository.findByCardId(cardId);
        // Compute basic summary
        Double totalDebit = txs.stream()
            .filter(t -> "DEBIT".equalsIgnoreCase(t.getTransactionType()))
            .mapToDouble(t -> t.getAmount().doubleValue())
            .sum();
            
        return ResponseEntity.ok(java.util.Map.of("totalSpent", totalDebit));
    }
}
