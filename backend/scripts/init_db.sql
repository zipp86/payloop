-- backend/scripts/init_db.sql
-- Run with: psql "$DATABASE_URL" -f init_db.sql
-- Creates base tables needed by PayLoop backend including realtime_events store.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USERS (basic)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE,
  full_name TEXT,
  password_hash TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user','merchant','admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- WALLETS
CREATE TABLE IF NOT EXISTS wallets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT, -- flexible to store email or user id
  balance NUMERIC(20,2) NOT NULL DEFAULT 0 CHECK (balance >= 0),
  qr_token TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active','frozen','suspended','inactive')),
  wallet_type TEXT NOT NULL CHECK (wallet_type IN ('user','merchant')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_wallet_user_id ON wallets(user_id);

-- MERCHANTS
CREATE TABLE IF NOT EXISTS merchants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_name TEXT NOT NULL,
  wallet_id UUID REFERENCES wallets(id),
  terminal_id TEXT UNIQUE,
  auto_onboarded BOOLEAN DEFAULT false,
  owner_email TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active','suspended','pending','inactive')),
  address TEXT,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_merchant_wallet_id ON merchants(wallet_id);

-- TRANSACTIONS
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  transaction_id TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('payment','deposit','withdrawal')),
  payer_wallet_id UUID REFERENCES wallets(id),
  payee_wallet_id UUID REFERENCES wallets(id),
  amount NUMERIC(20,2) NOT NULL CHECK (amount > 0),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','success','failed')),
  merchant_name TEXT,
  user_name TEXT,
  description TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transaction_payer ON transactions(payer_wallet_id);
CREATE INDEX IF NOT EXISTS idx_transaction_payee ON transactions(payee_wallet_id);
CREATE INDEX IF NOT EXISTS idx_transaction_status ON transactions(status);

-- REALTIME EVENTS (queue fallback for notifications)
CREATE TABLE IF NOT EXISTS realtime_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  delivered BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  delivered_at TIMESTAMP WITH TIME ZONE NULL
);

CREATE INDEX IF NOT EXISTS idx_realtime_delivered ON realtime_events(delivered);

-- OPTIONAL: Add sample admin user for testing (replace email/password_hash in prod)
INSERT INTO users (email, full_name, role)
SELECT 'demo@payloop.app', 'Demo Admin', 'admin'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'demo@payloop.app');

-- End of init_db.sql
