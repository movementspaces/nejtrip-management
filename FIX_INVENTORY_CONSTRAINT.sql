-- Fix foreign key constraint issue on inventories table
-- Run this in Supabase SQL Editor

-- Check if the constraint exists
DO $$ 
BEGIN
    -- Drop the foreign key constraint if it exists
    IF EXISTS (
        SELECT 1 
        FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_inventory_employee' 
        AND table_name = 'inventories'
    ) THEN
        ALTER TABLE public.inventories DROP CONSTRAINT fk_inventory_employee;
        RAISE NOTICE 'Constraint fk_inventory_employee dropped successfully';
    ELSE
        RAISE NOTICE 'Constraint fk_inventory_employee does not exist';
    END IF;
    
    -- Check if employee_id column exists and drop it if not needed
    IF EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'inventories' 
        AND column_name = 'employee_id'
    ) THEN
        -- If you need to keep employee_id but with better constraint:
        -- ALTER TABLE public.inventories 
        -- ADD CONSTRAINT fk_inventory_employee 
        -- FOREIGN KEY (employee_id) 
        -- REFERENCES public.employees(id) 
        -- ON DELETE SET NULL;
        
        -- Or drop the column if not needed:
        ALTER TABLE public.inventories DROP COLUMN IF EXISTS employee_id;
        RAISE NOTICE 'Column employee_id dropped from inventories';
    ELSE
        RAISE NOTICE 'Column employee_id does not exist in inventories';
    END IF;
END $$;
