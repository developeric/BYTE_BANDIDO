-- ============================================================
--  ESQUEMA DE LA BASE DE DATOS DE PUERTO REGISTRO
--  Define las 14 tablas del juego (sección 10 del guión).
--  Una "tabla" es como una planilla de Excel: columnas + filas.
--  Este archivo SOLO crea las tablas vacías; los datos los
--  carga seed.ts.
-- ============================================================

PRAGMA foreign_keys = ON;

-- Los 60 habitantes de la ciudad (nivel 1)
CREATE TABLE vecinos (
  id         INTEGER PRIMARY KEY,
  nombre     TEXT    NOT NULL,
  apellido   TEXT    NOT NULL,
  barrio     TEXT    NOT NULL,
  ocupacion  TEXT    NOT NULL,
  telefono   TEXT    NOT NULL,
  estafado   INTEGER NOT NULL DEFAULT 0 CHECK (estafado IN (0, 1))
);

-- Las casas de la ciudad; duenio_id apunta a vecinos.id (nivel 2)
CREATE TABLE casas (
  id           INTEGER PRIMARY KEY,
  direccion    TEXT    NOT NULL,
  barrio       TEXT    NOT NULL,
  duenio_id    INTEGER NOT NULL REFERENCES vecinos(id),
  valor        INTEGER NOT NULL,
  tiene_alarma INTEGER NOT NULL CHECK (tiene_alarma IN (0, 1)),
  tiene_perro  INTEGER NOT NULL CHECK (tiene_perro IN (0, 1))
);

-- Guardias de seguridad (nivel 6)
CREATE TABLE guardias (
  id         INTEGER PRIMARY KEY,
  nombre     TEXT    NOT NULL,
  apellido   TEXT    NOT NULL,
  casa_id    INTEGER REFERENCES casas(id),
  turno      TEXT    NOT NULL,
  companeros INTEGER NOT NULL DEFAULT 0,
  antiguedad INTEGER NOT NULL DEFAULT 0
);

-- Cuentas bancarias (nivel 7)
CREATE TABLE cuentas (
  id         INTEGER PRIMARY KEY,
  vecino_id  INTEGER NOT NULL REFERENCES vecinos(id),
  banco       TEXT    NOT NULL,
  saldo       INTEGER NOT NULL,
  descripcion TEXT    NOT NULL
);

-- Eventos de la ciudad; "hora" es la hora del día, de 0 a 23 (nivel 10)
CREATE TABLE eventos (
  id              INTEGER PRIMARY KEY,
  nombre          TEXT    NOT NULL,
  barrio          TEXT    NOT NULL,
  fecha           TEXT    NOT NULL,
  hora            INTEGER NOT NULL CHECK (hora BETWEEN 0 AND 23),
  organizador_id  INTEGER REFERENCES vecinos(id)
);

-- Cajas fuertes; "codigo" puede estar vacío (NULL) (nivel 11)
CREATE TABLE cajas_fuertes (
  id        INTEGER PRIMARY KEY,
  casa_id   INTEGER NOT NULL REFERENCES casas(id),
  codigo    TEXT,
  contenido TEXT    NOT NULL,
  valor     INTEGER NOT NULL
);

-- Empresas, incluidas las "fantasma" (nivel 14)
CREATE TABLE empresas (
  id         INTEGER PRIMARY KEY,
  nombre     TEXT    NOT NULL,
  rubro      TEXT    NOT NULL,
  duenio_id  INTEGER NOT NULL REFERENCES vecinos(id)
);

-- Transferencias de plata entre cuentas (nivel 15)
CREATE TABLE movimientos (
  id              INTEGER PRIMARY KEY,
  cuenta_origen   INTEGER NOT NULL REFERENCES cuentas(id),
  cuenta_destino  INTEGER NOT NULL REFERENCES cuentas(id),
  monto           INTEGER NOT NULL,
  fecha           TEXT    NOT NULL,
  concepto        TEXT    NOT NULL
);

-- Empleados; jefe_id apunta a otro empleado de la MISMA tabla (nivel 22)
CREATE TABLE empleados (
  id         INTEGER PRIMARY KEY,
  nombre     TEXT    NOT NULL,
  apellido   TEXT    NOT NULL,
  empresa_id INTEGER NOT NULL REFERENCES empresas(id),
  jefe_id    INTEGER REFERENCES empleados(id)
);

-- Contratos de obras públicas (nivel 22)
CREATE TABLE contratos (
  id          INTEGER PRIMARY KEY,
  empresa_id  INTEGER NOT NULL REFERENCES empresas(id),
  obra        TEXT    NOT NULL,
  monto       INTEGER NOT NULL,
  fecha       TEXT    NOT NULL,
  estado      TEXT    NOT NULL
);

-- Agenda de actividades de los vecinos (nivel 27)
CREATE TABLE agenda (
  id         INTEGER PRIMARY KEY,
  vecino_id  INTEGER NOT NULL REFERENCES vecinos(id),
  fecha      TEXT    NOT NULL,
  hora       INTEGER NOT NULL CHECK (hora BETWEEN 0 AND 23),
  actividad  TEXT    NOT NULL,
  lugar      TEXT    NOT NULL
);

-- Personal autorizado a entrar a la Torre Codicia (nivel 28)
CREATE TABLE personal_autorizado (
  id      INTEGER PRIMARY KEY,
  nombre  TEXT NOT NULL,
  puesto  TEXT NOT NULL
);

-- Registro de entradas a las puertas de la Torre (nivel 30)
CREATE TABLE accesos (
  id          INTEGER PRIMARY KEY,
  persona_id  INTEGER NOT NULL,
  puerta      TEXT    NOT NULL,
  fecha_hora  TEXT    NOT NULL
);

-- Vecinos estafados y cuánto perdieron (nivel 38)
CREATE TABLE estafados (
  id       INTEGER PRIMARY KEY,
  nombre   TEXT    NOT NULL,
  perdido  INTEGER NOT NULL
);
