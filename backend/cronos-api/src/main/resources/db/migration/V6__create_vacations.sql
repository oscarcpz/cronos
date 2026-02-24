-- V6: Vacaciones y permisos
CREATE TYPE vacation_type AS ENUM ('VACACIONES', 'FESTIVO', 'PERMISO');

CREATE TABLE vacations (
    id          BIGSERIAL PRIMARY KEY,
    employee_id BIGINT        NOT NULL REFERENCES employees (id) ON DELETE CASCADE,
    type        vacation_type NOT NULL DEFAULT 'VACACIONES',
    start_date  DATE          NOT NULL,
    end_date    DATE          NOT NULL,
    notes       TEXT,
    created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT chk_vacation_dates CHECK (end_date >= start_date)
);

CREATE INDEX idx_vacations_employee ON vacations (employee_id);
CREATE INDEX idx_vacations_dates ON vacations (start_date, end_date);
CREATE INDEX idx_vacations_type ON vacations (type);
