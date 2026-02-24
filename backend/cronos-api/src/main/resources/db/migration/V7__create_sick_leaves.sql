-- V7: Bajas médicas
CREATE TABLE sick_leaves (
    id          BIGSERIAL PRIMARY KEY,
    employee_id BIGINT NOT NULL REFERENCES employees (id) ON DELETE CASCADE,
    start_date  DATE   NOT NULL,
    end_date    DATE,
    notes       TEXT,
    created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_sick_leaves_employee ON sick_leaves (employee_id);
CREATE INDEX idx_sick_leaves_dates ON sick_leaves (start_date);
