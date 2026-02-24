-- V8: Convertir ENUMs nativos de PostgreSQL a VARCHAR para compatibilidad con Hibernate 6.
-- Hibernate envía parámetros de enum como 'character varying', lo que no es directamente
-- comparable con tipos ENUM nativos de PostgreSQL sin un cast explícito.

-- Convertir projects.status de project_status a VARCHAR(20)
ALTER TABLE projects ALTER COLUMN status DROP DEFAULT;
ALTER TABLE projects ALTER COLUMN status TYPE VARCHAR(20) USING status::text;
ALTER TABLE projects ALTER COLUMN status SET DEFAULT 'ABIERTO';

DROP TYPE project_status;

-- Convertir vacations.type de vacation_type a VARCHAR(20)
ALTER TABLE vacations ALTER COLUMN type DROP DEFAULT;
ALTER TABLE vacations ALTER COLUMN type TYPE VARCHAR(20) USING type::text;
ALTER TABLE vacations ALTER COLUMN type SET DEFAULT 'VACACIONES';

DROP TYPE vacation_type;
