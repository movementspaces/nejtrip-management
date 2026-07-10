-- =====================================================
-- Migration: Operational Expenses & Employee Earnings
-- Purpose: Add support for operational expenses and employee earnings tracking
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

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_expenses_type ON public.expenses(expense_type);
CREATE INDEX IF NOT EXISTS idx_expenses_operational_category ON public.expenses(operational_category);
CREATE INDEX IF NOT EXISTS idx_expenses_employee ON public.expenses(employee_id);
CREATE INDEX IF NOT EXISTS idx_expenses_invoice_number ON public.expenses(invoice_number);

-- Add comments
COMMENT ON COLUMN public.expenses.expense_type IS 'Tipe pengeluaran: Trip atau Operasional';
COMMENT ON COLUMN public.expenses.operational_category IS 'Kategori pengeluaran operasional';
COMMENT ON COLUMN public.expenses.employee_id IS 'Karyawan terkait (untuk gaji, kasbon, bonus)';
COMMENT ON COLUMN public.expenses.invoice_number IS 'Nomor invoice yang di-generate otomatis';
COMMENT ON COLUMN public.expenses.invoice_date IS 'Tanggal invoice dibuat';
COMMENT ON COLUMN public.expenses.invoice_sent IS 'Status apakah invoice/slip sudah dikirim';
COMMENT ON COLUMN public.expenses.notes_internal IS 'Catatan internal untuk admin';

-- 2. Enhance employees table
ALTER TABLE public.employees
ADD COLUMN IF NOT EXISTS bank_name text,
ADD COLUMN IF NOT EXISTS bank_account_number text,
ADD COLUMN IF NOT EXISTS bank_account_name text,
ADD COLUMN IF NOT EXISTS salary_amount numeric(14,2) DEFAULT 0 CHECK (salary_amount >= 0);

COMMENT ON COLUMN public.employees.bank_name IS 'Nama bank karyawan';
COMMENT ON COLUMN public.employees.bank_account_number IS 'Nomor rekening karyawan';
COMMENT ON COLUMN public.employees.bank_account_name IS 'Nama pemilik rekening';
COMMENT ON COLUMN public.employees.salary_amount IS 'Gaji pokok per bulan';

-- 3. Create employee_earnings table for tracking monthly earnings
CREATE TABLE IF NOT EXISTS public.employee_earnings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id uuid REFERENCES public.employees(id) ON DELETE CASCADE,
    period_month text NOT NULL, -- Format: YYYY-MM
    salary_amount numeric(14,2) DEFAULT 0 CHECK (salary_amount >= 0),
    bonus_amount numeric(14,2) DEFAULT 0 CHECK (bonus_amount >= 0),
    loan_amount numeric(14,2) DEFAULT 0 CHECK (loan_amount >= 0), -- kasbon
    deduction_amount numeric(14,2) DEFAULT 0 CHECK (deduction_amount >= 0), -- potongan
    total_earnings numeric(14,2) GENERATED ALWAYS AS (salary_amount + bonus_amount - loan_amount - deduction_amount) STORED,
    paid_status text DEFAULT 'Belum Lunas' CHECK (paid_status IN ('Belum Lunas', 'Lunas')),
    payment_date date,
    notes text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(employee_id, period_month)
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_employee_earnings_employee ON public.employee_earnings(employee_id);
CREATE INDEX IF NOT EXISTS idx_employee_earnings_period ON public.employee_earnings(period_month);
CREATE INDEX IF NOT EXISTS idx_employee_earnings_status ON public.employee_earnings(paid_status);

-- Add RLS policies
ALTER TABLE public.employee_earnings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for authenticated users" ON public.employee_earnings
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Enable insert for authenticated users" ON public.employee_earnings
    FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Enable update for authenticated users" ON public.employee_earnings
    FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Enable delete for authenticated users" ON public.employee_earnings
    FOR DELETE TO authenticated USING (true);

-- Add comments
COMMENT ON TABLE public.employee_earnings IS 'Tracking penghasilan karyawan per bulan';
COMMENT ON COLUMN public.employee_earnings.period_month IS 'Periode bulan dalam format YYYY-MM';
COMMENT ON COLUMN public.employee_earnings.salary_amount IS 'Gaji pokok';
COMMENT ON COLUMN public.employee_earnings.bonus_amount IS 'Total bonus';
COMMENT ON COLUMN public.employee_earnings.loan_amount IS 'Total kasbon/pinjaman';
COMMENT ON COLUMN public.employee_earnings.deduction_amount IS 'Total potongan';
COMMENT ON COLUMN public.employee_earnings.total_earnings IS 'Total penghasilan bersih (computed)';

-- 4. Create function to auto-generate invoice number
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
    
    -- Count expenses with invoice in current month
    SELECT COUNT(*) + 1 INTO sequence_num
    FROM public.expenses
    WHERE invoice_number LIKE 'INV-' || current_year || current_month || '%';
    
    -- Format: INV-YYYYMM-001
    invoice_num := 'INV-' || current_year || current_month || '-' || lpad(sequence_num::text, 3, '0');
    
    RETURN invoice_num;
END;
$$;

COMMENT ON FUNCTION generate_invoice_number() IS 'Auto-generate nomor invoice dengan format INV-YYYYMM-XXX';

-- =====================================================
-- SELESAI! Struktur database sudah siap
-- =====================================================
