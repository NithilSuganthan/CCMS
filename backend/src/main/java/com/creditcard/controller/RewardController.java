package com.creditcard.controller;

import com.creditcard.model.Reward;
import com.creditcard.repository.RewardRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/rewards")
public class RewardController {

    @Autowired
    private RewardRepository rewardRepository;

    @GetMapping("/card/{cardId}")
    public ResponseEntity<?> getRewards(@PathVariable UUID cardId) {
        Optional<Reward> reward = rewardRepository.findByCardId(cardId);
        if (reward.isPresent()) {
            return ResponseEntity.ok(reward.get());
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/redeem")
    public ResponseEntity<?> redeemRewards(@RequestBody Map<String, Object> request) {
        UUID cardId = UUID.fromString((String) request.get("cardId"));
        int pointsToRedeem = (Integer) request.get("points");
        
        Optional<Reward> rewardOpt = rewardRepository.findByCardId(cardId);
        if (rewardOpt.isPresent()) {
            Reward r = rewardOpt.get();
            if (r.getPoints() >= pointsToRedeem) {
                int newPoints = r.getPoints() - pointsToRedeem;
                rewardRepository.updatePoints(cardId, newPoints, r.getTier());
                return ResponseEntity.ok(Map.of("message", "Redeemed successfully", "newBalance", newPoints));
            } else {
                return ResponseEntity.badRequest().body(Map.of("error", "Insufficient points"));
            }
        }
        return ResponseEntity.notFound().build();
    }
}
