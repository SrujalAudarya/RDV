-- ===================================================================
-- RDV - Renuka Designers Villa
-- Hardened Supabase / PostgreSQL SaaS Schema
-- ===================================================================

-- 1. Wholesale Inquiries & RFQs
CREATE TABLE IF NOT EXISTS wholesale_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_email TEXT,
  full_name TEXT NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 100),
  phone TEXT NOT NULL CHECK (char_length(phone) BETWEEN 7 AND 20),
  business_name TEXT NOT NULL CHECK (char_length(business_name) BETWEEN 2 AND 120),
  city TEXT DEFAULT 'Nagpur' CHECK (char_length(city) <= 80),
  product_category TEXT NOT NULL CHECK (char_length(product_category) <= 120),
  order_volume TEXT CHECK (char_length(order_volume) <= 80),
  notes TEXT DEFAULT '' CHECK (char_length(notes) <= 1200),
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'contacted', 'quoted', 'fulfilled', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status ON wholesale_inquiries(status);
CREATE INDEX IF NOT EXISTS idx_inquiries_created ON wholesale_inquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inquiries_owner ON wholesale_inquiries(owner_email);

ALTER TABLE wholesale_inquiries ENABLE ROW LEVEL SECURITY;

-- Public website form submissions may INSERT only with status forced to 'new'
CREATE POLICY "Public insert new inquiries only"
ON wholesale_inquiries FOR INSERT
TO anon
WITH CHECK (status = 'new');

-- Only authenticated admin / service role should read or modify
CREATE POLICY "Authenticated read own or admin inquiries"
ON wholesale_inquiries FOR SELECT
TO authenticated
USING (
  owner_email = auth.jwt() ->> 'email'
  OR (auth.jwt() ->> 'role') = 'admin'
);

CREATE POLICY "Admin update inquiries"
ON wholesale_inquiries FOR UPDATE
TO authenticated
USING ((auth.jwt() ->> 'role') = 'admin')
WITH CHECK ((auth.jwt() ->> 'role') = 'admin');


-- 2. Sample Kit Requests
CREATE TABLE IF NOT EXISTS sample_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_email TEXT,
  contact_name TEXT NOT NULL CHECK (char_length(contact_name) BETWEEN 2 AND 100),
  phone TEXT NOT NULL CHECK (char_length(phone) BETWEEN 7 AND 20),
  business_name TEXT DEFAULT '' CHECK (char_length(business_name) <= 120),
  establishment_type TEXT CHECK (char_length(establishment_type) <= 80),
  city TEXT DEFAULT 'Nagpur' CHECK (char_length(city) <= 80),
  delivery_address TEXT DEFAULT '' CHECK (char_length(delivery_address) <= 300),
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'packed', 'dispatched', 'delivered')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_samples_status ON sample_requests(status);
CREATE INDEX IF NOT EXISTS idx_samples_created ON sample_requests(created_at DESC);

ALTER TABLE sample_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public insert pending sample requests only"
ON sample_requests FOR INSERT
TO anon
WITH CHECK (status = 'pending');

CREATE POLICY "Authenticated read own or admin samples"
ON sample_requests FOR SELECT
TO authenticated
USING (
  owner_email = auth.jwt() ->> 'email'
  OR (auth.jwt() ->> 'role') = 'admin'
);


-- 3. Security & Activity Audit Logs (Service-role write / Admin read only)
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_email TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  resource TEXT,
  ip TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin read audit logs"
ON audit_logs FOR SELECT
TO authenticated
USING ((auth.jwt() ->> 'role') = 'admin');
