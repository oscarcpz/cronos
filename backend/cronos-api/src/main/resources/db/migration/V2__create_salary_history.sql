-- V2: Histórico de salarios
CREATE TABLE salary_history (
    id            BIGSERIAL PRIMARY KEY,
    employee_id   BIGINT       NOT NULL REFERENCES employees (id) ON DELETE CASCADE,
    effective_date DATE        NOT NULL,
    daily_rate    NUMERIC(10, 2),
    annual_salary NUMERIC(12, 2),
    company_cost  NUMERIC(10, 2),
    bonus         NUMERIC(10, 2),
    notes         TEXT,
    created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_salary_history_employee ON salary_history (employee_id);
CREATE INDEX idx_salary_history_date ON salary_history (effective_date);
