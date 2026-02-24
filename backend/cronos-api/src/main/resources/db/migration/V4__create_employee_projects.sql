-- V4: Relación empleado-proyecto (M:N con fechas y rol)
CREATE TABLE employee_projects (
    id          BIGSERIAL PRIMARY KEY,
    employee_id BIGINT  NOT NULL REFERENCES employees (id) ON DELETE CASCADE,
    project_id  BIGINT  NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    start_date  DATE    NOT NULL,
    end_date    DATE,
    role        VARCHAR(100),
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT uq_employee_project_start UNIQUE (employee_id, project_id, start_date)
);

CREATE INDEX idx_ep_employee ON employee_projects (employee_id);
CREATE INDEX idx_ep_project ON employee_projects (project_id);
CREATE INDEX idx_ep_active ON employee_projects (is_active);
