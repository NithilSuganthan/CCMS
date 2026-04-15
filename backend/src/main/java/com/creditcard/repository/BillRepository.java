package com.creditcard.repository;

import com.creditcard.model.Bill;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.Date;
import java.util.List;
import java.util.UUID;

@Repository
public class BillRepository {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private final RowMapper<Bill> rowMapper = (rs, rowNum) -> {
        Bill b = new Bill();
        b.setId(UUID.fromString(rs.getString("id")));
        b.setCardId(UUID.fromString(rs.getString("card_id")));
        if(rs.getDate("billing_period_start") != null) b.setBillingPeriodStart(rs.getDate("billing_period_start").toLocalDate());
        if(rs.getDate("billing_period_end") != null) b.setBillingPeriodEnd(rs.getDate("billing_period_end").toLocalDate());
        b.setTotalAmount(rs.getBigDecimal("total_amount"));
        b.setMinimumDue(rs.getBigDecimal("minimum_due"));
        if(rs.getDate("due_date") != null) b.setDueDate(rs.getDate("due_date").toLocalDate());
        b.setIsPaid(rs.getBoolean("is_paid"));
        if(rs.getTimestamp("generated_at") != null) b.setGeneratedAt(rs.getTimestamp("generated_at").toLocalDateTime());
        return b;
    };

    public List<Bill> findByCardId(UUID cardId) {
        String sql = "SELECT * FROM bills WHERE card_id = ? ORDER BY generated_at DESC";
        return jdbcTemplate.query(sql, rowMapper, cardId);
    }

    public int save(Bill bill) {
        String sql = "INSERT INTO bills (card_id, billing_period_start, billing_period_end, total_amount, minimum_due, due_date, is_paid) VALUES (?, ?, ?, ?, ?, ?, ?)";
        return jdbcTemplate.update(sql, bill.getCardId(), Date.valueOf(bill.getBillingPeriodStart()), Date.valueOf(bill.getBillingPeriodEnd()), bill.getTotalAmount(), bill.getMinimumDue(), Date.valueOf(bill.getDueDate()), bill.getIsPaid());
    }

    public int payBill(UUID billId) {
        String sql = "UPDATE bills SET is_paid = true WHERE id = ?";
        return jdbcTemplate.update(sql, billId);
    }
}
