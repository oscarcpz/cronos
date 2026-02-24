-- V1: Tabla de empleados
CREATE TABLE employees (
    id               BIGSERIAL PRIMARY KEY,
    first_name       VARCHAR(100) NOT NULL,
    last_name        VARCHAR(100) NOT NULL,
    email            VARCHAR(255) NOT NULL UNIQUE,
    phone            VARCHAR(30),
    join_date        DATE NOT NULL,
    leave_date       DATE,
    is_active        BOOLEAN NOT NULL DEFAULT TRUE,
    daily_rate       NUMERIC(10, 2),
    company_cost     NUMERIC(10, 2),
    annual_salary    NUMERIC(12, 2),
    bonus            NUMERIC(10, 2) DEFAULT 0,
    keycloak_user_id VARCHAR(255) UNIQUE,
    created_at       TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at       TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_employees_email ON employees (email);
CREATE INDEX idx_employees_active ON employees (is_active);
CREATE INDEX idx_employees_keycloak ON employees (keycloak_user_id);
