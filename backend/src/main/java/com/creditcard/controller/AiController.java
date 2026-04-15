package com.creditcard.controller;

import com.creditcard.ai.GroqService;
import com.creditcard.model.Transaction;
import com.creditcard.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    @Autowired
    private GroqService groqService;

    @Autowired
    private TransactionRepository transactionRepository;

    @PostMapping("/chat")
    public ResponseEntity<?> chat(@RequestBody Map<String, String> request) {
        String userMessage = request.get("message");
        String systemPrompt = "You are an AI financial assistant for a Credit Card Management System. Provide helpful, concise, and professional answers.";
        String response = groqService.generateResponse(systemPrompt, userMessage);
        return ResponseEntity.ok(Map.of("response", response));
    }

    @GetMapping("/spending-insights/{cardId}")
    public ResponseEntity<?> getSpendingInsights(@PathVariable UUID cardId) {
        List<Transaction> txs = transactionRepository.findByCardId(cardId);
        if (txs.isEmpty()) return ResponseEntity.ok(Map.of("insight", "No transactions found to analyze."));
        
        StringBuilder txLog = new StringBuilder();
        for (int i = 0; i < Math.min(txs.size(), 20); i++) {
            Transaction t = txs.get(i);
            txLog.append(t.getCategory()).append(": $").append(t.getAmount()).append("\n");
        }
        
        String systemPrompt = "You are an AI financial analyst. Review these main spending categories and amounts, and provide 2-3 short, personalized tips on how the user can save money.";
        String response = groqService.generateResponse(systemPrompt, txLog.toString());
        return ResponseEntity.ok(Map.of("insight", response));
    }

    @GetMapping("/fraud-alert/{cardId}")
    public ResponseEntity<?> checkFraudAlert(@PathVariable UUID cardId) {
        String systemPrompt = "You are a fraud detection AI. You notice a sudden spike in $500 electronics purchases at 3 AM from a new location. Write a brief alert message to the user explaining why this is suspicious.";
        String response = groqService.generateResponse(systemPrompt, "Please generate a mock fraud alert based on the system prompt scenario.");
        return ResponseEntity.ok(Map.of("alert", response));
    }

    @PostMapping("/credit-advice")
    public ResponseEntity<?> getCreditAdvice(@RequestBody Map<String, String> request) {
        String userScore = request.getOrDefault("score", "650");
        String systemPrompt = "You are a credit score advisor. Given a credit score, provide 3 actionable, bulleted tips to improve or maintain it. Keep it concise.";
        String response = groqService.generateResponse(systemPrompt, "My current credit score is " + userScore + ".");
        return ResponseEntity.ok(Map.of("advice", response));
    }

    @GetMapping("/recommend-card/{customerId}")
    public ResponseEntity<?> recommendCard(@PathVariable UUID customerId) {
        String systemPrompt = "You are a card recommendation engine. Recommend either a 'Travel Rewards Card', 'Cashback Card', or 'Low Interest Card' based on the user's spending habits. Provide a 2 sentence reason why.";
        String response = groqService.generateResponse(systemPrompt, "I spend mostly on flights and dining. What card do you recommend?");
        return ResponseEntity.ok(Map.of("recommendation", response));
    }
}
