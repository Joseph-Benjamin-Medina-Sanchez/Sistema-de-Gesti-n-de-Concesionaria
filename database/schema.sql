CREATE TABLE IF NOT EXISTS vehiculos (
    id             SERIAL         PRIMARY KEY,
    placa          VARCHAR(10)    NOT NULL UNIQUE,
    marca          VARCHAR(50)    NOT NULL,
    modelo         VARCHAR(60)    NOT NULL,
    anio           INTEGER        NOT NULL CHECK (anio >= 1950 AND anio <= 2030),
    color          VARCHAR(30)    NOT NULL,
    precio         NUMERIC(10, 2) NOT NULL CHECK (precio > 0),
    estado         VARCHAR(20)    NOT NULL DEFAULT 'Disponible'
                                  CHECK (estado IN ('Disponible', 'Vendido', 'En mantenimiento')),
    fecha_registro TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_vehiculos_estado ON vehiculos (estado);
CREATE INDEX IF NOT EXISTS idx_vehiculos_marca  ON vehiculos (marca);

INSERT INTO vehiculos (placa, marca, modelo, anio, color, precio, estado) VALUES
    ('PBA-1024', 'Toyota',    'Corolla', 2022, 'Blanco', 24500.00, 'Disponible'),
    ('GTR-4589', 'Chevrolet', 'Tracker', 2023, 'Gris',   22900.00, 'Disponible'),
    ('PCE-7821', 'Hyundai',   'Tucson',  2021, 'Negro',  28400.00, 'Vendido'),
    ('ABA-3390', 'Kia',       'Rio',     2020, 'Rojo',   15800.00, 'En mantenimiento'),
    ('MBD-9012', 'Mazda',     'CX-5',    2024, 'Azul',   33900.00, 'Disponible')
ON CONFLICT (placa) DO NOTHING;
