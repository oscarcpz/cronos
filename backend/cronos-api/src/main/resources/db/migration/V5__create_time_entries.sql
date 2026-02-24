-- V5: Imputación de horas
CREATE TABLE time_entries (
    id          BIGSERIAL PRIMARY KEY,
    employee_id BIGINT         NOT NULL REFERENCES employees (id) ON DELETE CASCADE,
    project_id  BIGINT         NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    entry_date  DATE           NOT NULL,
    hours       NUMERIC(4, 2)  NOT NULL CHECK (hours > 0 AND hours <= 24),
    notes       TEXT,
    created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT uq_time_entry UNIQUE (employee_id, project_id, entry_date)
);

CREATE INDEX idx_time_entries_employee ON time_entries (employee_id);
CREATE INDEX idx_time_entries_project ON time_entries (project_id);
CREATE INDEX idx_time_entries_date ON time_entries (entry_date);
CREATE INDEX idx_time_entries_employee_date ON time_entries (employee_id, entry_date);
