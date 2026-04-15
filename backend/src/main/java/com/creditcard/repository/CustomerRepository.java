package com.creditcard.repository;

import com.creditcard.model.Customer;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public class CustomerRepository {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private final RowMapper<Customer> rowMapper = (rs, rowNum) -> {
        Customer c = new Customer();
        c.setId(UUID.fromString(rs.getString("id")));
        c.setName(rs.getString("name"));
        c.setEmail(rs.getString("email"));
        c.setPhone(rs.getString("phone"));
        c.setAddress(rs.getString("address"));
        c.setCreditScore(rs.getInt("credit_score"));
        c.setPassword(rs.getString("password_hash"));
        if(rs.getTimestamp("created_at") != null) {
            c.setCreatedAt(rs.getTimestamp("created_at").toLocalDateTime());
        }
        return c;
    };

    public Optional<Customer> findByEmail(String email) {
        String sql = "SELECT * FROM customers WHERE email = ?";
        return jdbcTemplate.query(sql, rowMapper, email).stream().findFirst();
    }

    public Optional<Customer> findById(UUID id) {
        String sql = "SELECT * FROM customers WHERE id = ?";
        return jdbcTemplate.query(sql, rowMapper, id).stream().findFirst();
    }

    public int save(Customer customer) {
        String sql = "INSERT INTO customers (name, email, phone, address, credit_score, password_hash) VALUES (?, ?, ?, ?, ?, ?)";
        return jdbcTemplate.update(sql, customer.getName(), customer.getEmail(), customer.getPhone(), customer.getAddress(), customer.getCreditScore(), customer.getPassword());
    }

    public int update(Customer customer) {
        String sql = "UPDATE customers SET name = ?, phone = ?, address = ? WHERE id = ?";
        return jdbcTemplate.update(sql, customer.getName(), customer.getPhone(), customer.getAddress(), customer.getId());
    }
}
