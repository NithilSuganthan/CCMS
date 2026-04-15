package com.creditcard.repository;

import com.creditcard.model.CreditCard;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.Date;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class CreditCardRepository {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private final RowMapper<CreditCard> rowMapper = (rs, rowNum) -> {
        CreditCard c = new CreditCard();
        c.setId(UUID.fromString(rs.getString("id")));
        c.setCustomerId(UUID.fromString(rs.getString("customer_id")));
        c.setCardNumber(rs.getString("card_number"));
        c.setCardType(rs.getString("card_type"));
        c.setCreditLimit(rs.getBigDecimal("credit_limit"));
        c.setCurrentBalance(rs.getBigDecimal("current_balance"));
        if(rs.getDate("due_date") != null) c.setDueDate(rs.getDate("due_date").toLocalDate());
        c.setStatus(rs.getString("status"));
        if(rs.getDate("expiry_date") != null) c.setExpiryDate(rs.getDate("expiry_date").toLocalDate());
        c.setCvvHash(rs.getString("cvv_hash"));
        if(rs.getTimestamp("created_at") != null) c.setCreatedAt(rs.getTimestamp("created_at").toLocalDateTime());
        return c;
    };

    public List<CreditCard> findByCustomerId(UUID customerId) {
        String sql = "SELECT * FROM credit_cards WHERE customer_id = ?";
        return jdbcTemplate.query(sql, rowMapper, customerId);
    }

    public Optional<CreditCard> findById(UUID id) {
        String sql = "SELECT * FROM credit_cards WHERE id = ?";
        return jdbcTemplate.query(sql, rowMapper, id).stream().findFirst();
    }

    public int save(CreditCard card) {
        String sql = "INSERT INTO credit_cards (customer_id, card_number, card_type, credit_limit, current_balance, due_date, status, expiry_date, cvv_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
        return jdbcTemplate.update(sql, card.getCustomerId(), card.getCardNumber(), card.getCardType(), card.getCreditLimit(), card.getCurrentBalance(), Date.valueOf(card.getDueDate()), card.getStatus(), Date.valueOf(card.getExpiryDate()), card.getCvvHash());
    }

    public int updateStatus(UUID cardId, String status) {
        String sql = "UPDATE credit_cards SET status = ? WHERE id = ?";
        return jdbcTemplate.update(sql, status, cardId);
    }

    public int updateBalance(UUID cardId, java.math.BigDecimal amount) {
        // Adds to balance
        String sql = "UPDATE credit_cards SET current_balance = current_balance + ? WHERE id = ?";
        return jdbcTemplate.update(sql, amount, cardId);
    }
}
