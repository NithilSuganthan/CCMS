-- Users/Customers
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  phone VARCHAR(20),
  address TEXT,
  credit_score INT,
  password_hash VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Credit Cards
CREATE TABLE IF NOT EXISTS credit_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES customers(id),
  card_number VARCHAR(16) UNIQUE,
  card_type VARCHAR(20), -- VISA, MasterCard, etc.
  credit_limit DECIMAL(12,2),
  current_balance DECIMAL(12,2) DEFAULT 0,
  due_date DATE,
  status VARCHAR(20) DEFAULT 'ACTIVE', -- ACTIVE, BLOCKED, EXPIRED
  expiry_date DATE,
  cvv_hash TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Transactions
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id UUID REFERENCES credit_cards(id),
  amount DECIMAL(12,2),
  merchant_name VARCHAR(100),
  category VARCHAR(50), -- Food, Travel, Shopping, etc.
  transaction_type VARCHAR(20), -- DEBIT, CREDIT, REFUND
  status VARCHAR(20) DEFAULT 'SUCCESS',
  transaction_date TIMESTAMP DEFAULT NOW(),
  description TEXT
);

-- Rewards/Points
CREATE TABLE IF NOT EXISTS rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id UUID REFERENCES credit_cards(id),
  points INT DEFAULT 0,
  tier VARCHAR(20) DEFAULT 'SILVER', -- SILVER, GOLD, PLATINUM
  last_updated TIMESTAMP DEFAULT NOW()
);

-- Bills/Statements
CREATE TABLE IF NOT EXISTS bills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id UUID REFERENCES credit_cards(id),
  billing_period_start DATE,
  billing_period_end DATE,
  total_amount DECIMAL(12,2),
  minimum_due DECIMAL(12,2),
  due_date DATE,
  is_paid BOOLEAN DEFAULT FALSE,
  generated_at TIMESTAMP DEFAULT NOW()
);

-- Support Tickets
CREATE TABLE IF NOT EXISTS support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES customers(id),
  subject VARCHAR(200),
  description TEXT,
  status VARCHAR(20) DEFAULT 'OPEN',
  created_at TIMESTAMP DEFAULT NOW()
);
