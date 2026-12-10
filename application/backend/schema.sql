CREATE TABLE categories (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE equipment (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  serial VARCHAR(80) NOT NULL UNIQUE,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  location VARCHAR(100) NOT NULL,
  status VARCHAR(30) NOT NULL CHECK (
    status IN (
      'Operativo',
      'En mantenimiento',
      'Fuera de servicio'
    )
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO categories (name) VALUES
('Computadores'),
('Notebooks'),
('Monitores'),
('Servidores'),
('Equipos de red'),
('Perifericos'),
('Otros');
