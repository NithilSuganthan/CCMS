package com.creditcard.repository;

import com.creditcard.model.Transaction;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public class TransactionRepository {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private final RowMapper<Transaction> rowMapper = (rs, rowNum) -> {
        Transaction t = new Transaction();
        t.setId(UUID.fromString(rs.getString("id")));
        t.setCardId(UUID.fromString(rs.getString("card_id")));
        t.setAmount(rs.getBigDecimal("amount"));
        t.setMerchantName(rs.getString("merchant_name"));
        t.setCategory(rs.getString("category"));
        t.setTransactionType(rs.getString("transaction_type"));
        t.setStatus(rs.getString("status"));
        if(rs.getTimestamp("transaction_date") != null) t.setTransactionDate(rs.getTimestamp("transaction_date").toLocalDateTime());
        t.setDescription(rs.getString("description"));
        return t;
    };

    public List<Transaction> findByCardId(UUID cardId) {
        String sql = "SELECT * FROM transactions WHERE card_id = ? ORDER BY transaction_date DESC";
        return jdbcTemplate.query(sql, rowMapper, cardId);
    }

    public int save(Transaction t) {
        String sql = "INSERT INTO transactions (card_id, amount, merchant_name, category, transaction_type, status, description) VALUES (?, ?, ?, ?, ?, ?, ?)";
        return jdbcTemplate.update(sql, t.getCardId(), t.getAmount(), t.getMerchantName(), t.getCategory(), t.getTransactionType(), t.getStatus(), t.getDescription());
    }
}
