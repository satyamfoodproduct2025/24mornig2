-- Library Work Automate - Supabase Database Schema
-- Project: ytsdcglnbxpybdfnucjn
-- Create all tables for student management, seat booking, payments, and attendance

-- ==========================================
-- 1. STUDENTS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mobile_number VARCHAR(10) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    father_name VARCHAR(255),
    address TEXT,
    admission_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster mobile number lookups
CREATE INDEX IF NOT EXISTS idx_students_mobile ON students(mobile_number);

-- ==========================================
-- 2. SEAT BOOKINGS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS seat_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    mobile_number VARCHAR(10) NOT NULL,
    seat_number INTEGER NOT NULL,
    shift_number INTEGER NOT NULL CHECK (shift_number BETWEEN 1 AND 4),
    batch_time VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(seat_number, shift_number)
);

-- Indexes for seat bookings
CREATE INDEX IF NOT EXISTS idx_bookings_student ON seat_bookings(student_id);
CREATE INDEX IF NOT EXISTS idx_bookings_mobile ON seat_bookings(mobile_number);
CREATE INDEX IF NOT EXISTS idx_bookings_seat_shift ON seat_bookings(seat_number, shift_number);

-- ==========================================
-- 3. PAYMENT RECORDS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS payment_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    mobile_number VARCHAR(10) NOT NULL,
    payment_year INTEGER NOT NULL,
    payment_month INTEGER NOT NULL CHECK (payment_month BETWEEN 1 AND 12),
    required_amount INTEGER NOT NULL DEFAULT 300,
    paid_amount INTEGER NOT NULL DEFAULT 0,
    payment_status VARCHAR(20) DEFAULT 'unpaid' CHECK (payment_status IN ('paid', 'partial', 'unpaid')),
    payment_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(mobile_number, payment_year, payment_month)
);

-- Indexes for payment records
CREATE INDEX IF NOT EXISTS idx_payments_student ON payment_records(student_id);
CREATE INDEX IF NOT EXISTS idx_payments_mobile ON payment_records(mobile_number);
CREATE INDEX IF NOT EXISTS idx_payments_year_month ON payment_records(payment_year, payment_month);

-- ==========================================
-- 4. PAYMENT OVERRIDES TABLE (For Custom Rates)
-- ==========================================
CREATE TABLE IF NOT EXISTS payment_overrides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    mobile_number VARCHAR(10) UNIQUE NOT NULL,
    custom_rate_per_shift INTEGER DEFAULT 0,
    fixed_total_payment INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for payment overrides
CREATE INDEX IF NOT EXISTS idx_overrides_mobile ON payment_overrides(mobile_number);

-- ==========================================
-- 5. ATTENDANCE RECORDS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS attendance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    mobile_number VARCHAR(10) NOT NULL,
    attendance_date DATE NOT NULL,
    check_in_time TIME,
    check_out_time TIME,
    is_present BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for attendance records
CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance_records(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_mobile ON attendance_records(mobile_number);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance_records(attendance_date);
CREATE INDEX IF NOT EXISTS idx_attendance_mobile_date ON attendance_records(mobile_number, attendance_date);

-- ==========================================
-- 6. ATTENDANCE SESSIONS TABLE (Multiple check-ins per day)
-- ==========================================
CREATE TABLE IF NOT EXISTS attendance_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attendance_id UUID REFERENCES attendance_records(id) ON DELETE CASCADE,
    mobile_number VARCHAR(10) NOT NULL,
    attendance_date DATE NOT NULL,
    session_number INTEGER NOT NULL,
    check_in_time TIME NOT NULL,
    check_out_time TIME,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for attendance sessions
CREATE INDEX IF NOT EXISTS idx_sessions_attendance ON attendance_sessions(attendance_id);
CREATE INDEX IF NOT EXISTS idx_sessions_mobile_date ON attendance_sessions(mobile_number, attendance_date);

-- ==========================================
-- 7. LIBRARY SETTINGS TABLE (QR/GPS)
-- ==========================================
CREATE TABLE IF NOT EXISTS library_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_key VARCHAR(50) UNIQUE NOT NULL,
    setting_value TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default settings
INSERT INTO library_settings (setting_key, setting_value) VALUES
('qr_code', 'LibraryWorkAutomate_StaticQR_v1'),
('gps_latitude', '25.6127'),
('gps_longitude', '85.1589'),
('gps_range_meters', '20'),
('total_seats', '50'),
('default_rate_per_shift', '300')
ON CONFLICT (setting_key) DO NOTHING;

-- ==========================================
-- 8. SYSTEM LOGS TABLE (For Debugging)
-- ==========================================
CREATE TABLE IF NOT EXISTS system_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    log_type VARCHAR(50),
    log_message TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for system logs
CREATE INDEX IF NOT EXISTS idx_logs_type ON system_logs(log_type);
CREATE INDEX IF NOT EXISTS idx_logs_created ON system_logs(created_at);

-- ==========================================
-- FUNCTIONS & TRIGGERS
-- ==========================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to all tables
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON seat_bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payment_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_overrides_updated_at BEFORE UPDATE ON payment_overrides
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_attendance_updated_at BEFORE UPDATE ON attendance_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_settings_updated_at BEFORE UPDATE ON library_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

-- Enable RLS on all tables
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE seat_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE library_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_logs ENABLE ROW LEVEL SECURITY;

-- Public read access for anon users (since we're using anon key)
CREATE POLICY "Public read access for students" ON students FOR SELECT USING (true);
CREATE POLICY "Public insert access for students" ON students FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update access for students" ON students FOR UPDATE USING (true);
CREATE POLICY "Public delete access for students" ON students FOR DELETE USING (true);

CREATE POLICY "Public access for bookings" ON seat_bookings FOR ALL USING (true);
CREATE POLICY "Public access for payments" ON payment_records FOR ALL USING (true);
CREATE POLICY "Public access for overrides" ON payment_overrides FOR ALL USING (true);
CREATE POLICY "Public access for attendance" ON attendance_records FOR ALL USING (true);
CREATE POLICY "Public access for sessions" ON attendance_sessions FOR ALL USING (true);
CREATE POLICY "Public access for settings" ON library_settings FOR ALL USING (true);
CREATE POLICY "Public access for logs" ON system_logs FOR ALL USING (true);

-- ==========================================
-- SAMPLE DATA (Optional - Remove if not needed)
-- ==========================================

-- Insert sample student data
INSERT INTO students (mobile_number, full_name, father_name, address, admission_date) VALUES
('6201530654', 'Avinash Kumar', 'Ram Pravesh Singh', 'Patna, Bihar', '2025-08-01'),
('9876543210', 'Rahul Sharma', 'Suresh Sharma', 'Delhi, India', '2025-08-15'),
('9988776655', 'Priya Singh', 'Rakesh Singh', 'Mumbai, India', '2025-09-01')
ON CONFLICT (mobile_number) DO NOTHING;

-- Insert sample payment records
INSERT INTO payment_records (mobile_number, payment_year, payment_month, required_amount, paid_amount, payment_status)
SELECT mobile_number, 2025, 9, 900, 900, 'paid' FROM students WHERE mobile_number = '6201530654'
ON CONFLICT (mobile_number, payment_year, payment_month) DO NOTHING;

INSERT INTO payment_records (mobile_number, payment_year, payment_month, required_amount, paid_amount, payment_status)
SELECT mobile_number, 2025, 8, 300, 300, 'paid' FROM students WHERE mobile_number = '9876543210'
ON CONFLICT (mobile_number, payment_year, payment_month) DO NOTHING;

INSERT INTO payment_records (mobile_number, payment_year, payment_month, required_amount, paid_amount, payment_status)
SELECT mobile_number, 2025, 9, 300, 200, 'partial' FROM students WHERE mobile_number = '9876543210'
ON CONFLICT (mobile_number, payment_year, payment_month) DO NOTHING;

-- Insert sample attendance records
INSERT INTO attendance_records (mobile_number, attendance_date, is_present)
SELECT mobile_number, '2025-10-11', true FROM students WHERE mobile_number = '6201530654'
ON CONFLICT DO NOTHING;

-- Insert sample attendance sessions
INSERT INTO attendance_sessions (mobile_number, attendance_date, session_number, check_in_time, check_out_time)
SELECT mobile_number, '2025-10-11', 1, '09:00:00', '13:00:00' FROM students WHERE mobile_number = '6201530654'
ON CONFLICT DO NOTHING;

-- ==========================================
-- VIEWS FOR EASY QUERYING
-- ==========================================

-- View: Student with seat information
CREATE OR REPLACE VIEW student_seat_info AS
SELECT 
    s.id,
    s.mobile_number,
    s.full_name,
    s.father_name,
    s.address,
    s.admission_date,
    COALESCE(sb.seat_number, 0) as seat_number,
    COUNT(DISTINCT sb.shift_number) as total_shifts,
    STRING_AGG(DISTINCT sb.shift_number::text, ',' ORDER BY sb.shift_number::text) as shifts
FROM students s
LEFT JOIN seat_bookings sb ON s.mobile_number = sb.mobile_number
GROUP BY s.id, s.mobile_number, s.full_name, s.father_name, s.address, s.admission_date, sb.seat_number;

-- View: Monthly payment summary
CREATE OR REPLACE VIEW monthly_payment_summary AS
SELECT 
    s.mobile_number,
    s.full_name,
    pr.payment_year,
    pr.payment_month,
    pr.required_amount,
    pr.paid_amount,
    pr.payment_status,
    (pr.required_amount - pr.paid_amount) as remaining_amount
FROM students s
LEFT JOIN payment_records pr ON s.mobile_number = pr.mobile_number
ORDER BY pr.payment_year DESC, pr.payment_month DESC;

-- View: Attendance summary
CREATE OR REPLACE VIEW attendance_summary AS
SELECT 
    s.mobile_number,
    s.full_name,
    COUNT(CASE WHEN ar.is_present = true THEN 1 END) as present_days,
    COUNT(CASE WHEN ar.is_present = false THEN 1 END) as absent_days,
    COUNT(*) as total_days
FROM students s
LEFT JOIN attendance_records ar ON s.mobile_number = ar.mobile_number
GROUP BY s.mobile_number, s.full_name;

-- ==========================================
-- COMPLETION MESSAGE
-- ==========================================
-- Schema created successfully!
-- Run this in Supabase SQL Editor
