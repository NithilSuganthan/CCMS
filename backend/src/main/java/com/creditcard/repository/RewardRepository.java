package com.creditcard.repository;

import com.creditcard.model.Reward;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public class RewardRepository {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private final RowMapper<Reward> rowMapper = (rs, rowNum) -> {
        Reward r = new Reward();
        r.setId(UUID.fromString(rs.getString("id")));
        r.setCardId(UUID.fromString(rs.getString("card_id")));
        r.setPoints(rs.getInt("points"));
        r.setTier(rs.getString("tier"));
        if(rs.getTimestamp("last_updated") != null) r.setLastUpdated(rs.getTimestamp("last_updated").toLocalDateTime());
        return r;
    };

    public Optional<Reward> findByCardId(UUID cardId) {
        String sql = "SELECT * FROM rewards WHERE card_id = ?";
        return jdbcTemplate.query(sql, rowMapper, cardId).stream().findFirst();
    }

    public int save(Reward reward) {
        String sql = "INSERT INTO rewards (card_id, points, tier) VALUES (?, ?, ?)";
        return jdbcTemplate.update(sql, reward.getCardId(), reward.getPoints(), reward.getTier());
    }

    public int updatePoints(UUID cardId, int newTotalPoints, String tier) {
        String sql = "UPDATE rewards SET points = ?, tier = ?, last_updated = NOW() WHERE card_id = ?";
        return jdbcTemplate.update(sql, newTotalPoints, tier, cardId);
    }
}
