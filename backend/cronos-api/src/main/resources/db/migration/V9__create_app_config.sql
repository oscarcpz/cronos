-- V9: Tabla de configuración de la aplicación (clave/valor)
CREATE TABLE app_config (
    key         VARCHAR(100) PRIMARY KEY,
    value       VARCHAR(500) NOT NULL,
    description TEXT,
    updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Parámetros iniciales
INSERT INTO app_config (key, value, description, updated_at) VALUES
    ('empresa.factor_coste',
     '1.32',
     'Factor multiplicador para calcular el coste de empresa: coste_empresa = salario_bruto_anual × factor',
     NOW()),
    ('empresa.dias_laborales',
     '221',
     'Número de días laborables anuales para calcular la tarifa diaria: tarifa_diaria = coste_empresa / dias_laborales',
     NOW());
