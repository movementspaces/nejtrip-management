-- =====================================================
-- COPY DAN JALANKAN DI SUPABASE SQL EDITOR
-- =====================================================
-- Migration 017: Operational Expenses & Employee Earnings
-- =====================================================

-- 1. Enhance expenses table for operational expenses
ALTER TABLE public.expenses
ADD COLUMN IF NOT EXISTS expense_type text DEFAULT 'Trip' CHECK (expense_type IN ('Trip', 'Operasional')),
ADD COLUMN IF NOT EXISTS operational_category text CHECK (operational_category IN ('Gaji', 'Kasbon', 'Bonus', 'Sewa', 'Utilitas', 'Pemeliharaan', 'Lain-lain')),
ADD COLUMN IF NOT EXISTS employee_id uuid REFERENCES public.employees(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS invoice_number text,
ADD COLUMN IF NOT EXISTS invoice_date date,
ADD COLUMN IF NOT EXISTS invoice_sent boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS notes_internal text;

CREATE INDEX IF NOT EXISTS idx_expenses_type ON public.expenses(expense_type);
CREATE INDEX IF NOT EXISTS idx_expenses_operational_category ON public.expenses(operational_category);
CREATE INDEX IF NOT EXISTS idx_expenses_employee ON public.expenses(employee_id);
CREATE INDEX IF NOT EXISTS idx_expenses_invoice_number ON public.expenses(invoice_number);

-- 2. Enhance employees table
ALTER TABLE public.employees
ADD COLUMN IF NOT EXISTS bank_name text,
ADD COLUMN IF NOT EXISTS bank_account_number text,
ADD COLUMN IF NOT EXISTS bank_account_name text,
ADD COLUMN IF NOT EXISTS salary_amount numeric(14,2) DEFAULT 0 CHECK (salary_amount >= 0);

-- 3. Create employee_earnings table
CREATE TABLE IF NOT EXISTS public.employee_earnings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id uuid REFERENCES public.employees(id) ON DELETE CASCADE,
    period_month text NOT NULL,
    salary_amount numeric(14,2) DEFAULT 0 CHECK (salary_amount >= 0),
    bonus_amount numeric(14,2) DEFAULT 0 CHECK (bonus_amount >= 0),
    loan_amount numeric(14,2) DEFAULT 0 CHECK (loan_amount >= 0),
    deduction_amount numeric(14,2) DEFAULT 0 CHECK (deduction_amount >= 0),
    total_earnings numeric(14,2) GENERATED ALWAYS AS (salary_amount + bonus_amount - loan_amount - deduction_amount) STORED,
    paid_status text DEFAULT 'Belum Lunas' CHECK (paid_status IN ('Belum Lunas', 'Lunas')),
    payment_date date,
    notes text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(employee_id, period_month)
);

CREATE INDEX IF NOT EXISTS idx_employee_earnings_employee ON public.employee_earnings(employee_id);
CREATE INDEX IF NOT EXISTS idx_employee_earnings_period ON public.employee_earnings(period_month);
CREATE INDEX IF NOT EXISTS idx_employee_earnings_status ON public.employee_earnings(paid_status);

-- RLS policies
ALTER TABLE public.employee_earnings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for authenticated users" ON public.employee_earnings
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Enable insert for authenticated users" ON public.employee_earnings
    FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Enable update for authenticated users" ON public.employee_earnings
    FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Enable delete for authenticated users" ON public.employee_earnings
    FOR DELETE TO authenticated USING (true);

-- 4. Invoice number generator function
CREATE OR REPLACE FUNCTION generate_invoice_number()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
    current_year text;
    current_month text;
    sequence_num int;
    invoice_num text;
BEGIN
    current_year := to_char(current_date, 'YYYY');
    current_month := to_char(current_date, 'MM');
    
    SELECT COUNT(*) + 1 INTO sequence_num
    FROM public.expenses
    WHERE invoice_number LIKE 'INV-' || current_year || current_month || '%';
    
    invoice_num := 'INV-' || current_year || current_month || '-' || lpad(sequence_num::text, 3, '0');
    
    RETURN invoice_num;
END;
$$;

-- =====================================================
-- SELESAI! Refresh aplikasi untuk melihat perubahan
-- =====================================================
