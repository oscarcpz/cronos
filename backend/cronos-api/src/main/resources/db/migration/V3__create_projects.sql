-- V3: Tabla de proyectos
CREATE TYPE project_status AS ENUM ('ABIERTO', 'CERRADO');

CREATE TABLE projects (
    id             BIGSERIAL PRIMARY KEY,
    name           VARCHAR(255)   NOT NULL,
    description    TEXT,
    work_order     VARCHAR(100)   NOT NULL UNIQUE,
    start_date     DATE           NOT NULL,
    end_date       DATE,
    status         project_status NOT NULL DEFAULT 'ABIERTO',
    billing_amount NUMERIC(14, 2),
    created_at     TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at     TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_projects_work_order ON projects (work_order);
CREATE INDEX idx_projects_status ON projects (status);
CREATE INDEX idx_projects_dates ON projects (start_date, end_date);
