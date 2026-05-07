import pool from './database.js';

const initDatabase = async () => {
  const client = await pool.connect();
  try {
    console.log('🌌 Inicializando base de datos Multiverso...');
    await client.query('BEGIN');

    // ── UNIVERSOS ─────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS universos (
        id_universo    SERIAL PRIMARY KEY,
        nombre         VARCHAR(150) NOT NULL,
        imagen         TEXT,
        descripcion    TEXT,
        genero         VARCHAR(100),
        fecha_creacion TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // ── TIPOS DE PERSONAJE ────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS tipos_personaje (
        id_tipo     SERIAL PRIMARY KEY,
        id_universo INT NOT NULL REFERENCES universos(id_universo) ON DELETE CASCADE,
        nombre      VARCHAR(100) NOT NULL,
        descripcion TEXT
      );
    `);

    // ── ESTADOS DE PERSONAJE ──────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS estados_personaje (
        id_estado SERIAL PRIMARY KEY,
        nombre    VARCHAR(100) NOT NULL UNIQUE
      );
    `);

    // ── PERSONAJES ────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS personajes (
        id_personaje   SERIAL PRIMARY KEY,
        id_universo    INT NOT NULL REFERENCES universos(id_universo) ON DELETE CASCADE,
        id_tipo        INT NOT NULL REFERENCES tipos_personaje(id_tipo),
        id_estado      INT NOT NULL REFERENCES estados_personaje(id_estado),
        nombre         VARCHAR(150) NOT NULL,
        imagen         TEXT,
        descripcion    TEXT,
        nivel          INT,
        edad           INT,
        poder          INT,
        fecha_creacion TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // ── HABILIDADES ───────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS habilidades (
        id_habilidad SERIAL PRIMARY KEY,
        id_personaje INT NOT NULL REFERENCES personajes(id_personaje) ON DELETE CASCADE,
        nombre       VARCHAR(150) NOT NULL,
        descripcion  TEXT,
        tipo         VARCHAR(100),
        poder        INT
      );
    `);

    // ── OBJETOS ───────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS objetos (
        id_objeto    SERIAL PRIMARY KEY,
        id_personaje INT NOT NULL REFERENCES personajes(id_personaje) ON DELETE CASCADE,
        nombre       VARCHAR(150) NOT NULL,
        descripcion  TEXT,
        categoria    VARCHAR(100),
        rareza       VARCHAR(100)
      );
    `);

    // ── GRUPOS ────────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS grupos (
        id_grupo     SERIAL PRIMARY KEY,
        id_personaje INT NOT NULL REFERENCES personajes(id_personaje) ON DELETE CASCADE,
        nombre       VARCHAR(150) NOT NULL,
        imagen       TEXT,
        objetivo     TEXT,
        descripcion  TEXT
      );
    `);

    // ── DIMENSIONES (entidad específica del universo) ─────
    await client.query(`
      CREATE TABLE IF NOT EXISTS dimensiones (
        id_dimension SERIAL PRIMARY KEY,
        id_universo  INT NOT NULL REFERENCES universos(id_universo) ON DELETE CASCADE,
        nombre       VARCHAR(150) NOT NULL,
        descripcion  TEXT,
        tipo         VARCHAR(100)
      );
    `);

    // ── ÍNDICES ───────────────────────────────────────────
    await client.query(`CREATE INDEX IF NOT EXISTS idx_personajes_universo ON personajes(id_universo);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_tipos_universo       ON tipos_personaje(id_universo);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_habilidades_personaje ON habilidades(id_personaje);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_objetos_personaje     ON objetos(id_personaje);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_grupos_personaje      ON grupos(id_personaje);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_dimensiones_universo  ON dimensiones(id_universo);`);

    // ── ESTADOS POR DEFECTO ───────────────────────────────
    await client.query(`
      INSERT INTO estados_personaje (nombre)
      VALUES ('Activo'), ('Inactivo'), ('Eliminado'), ('En desarrollo'),
             ('Evolucionado'), ('Transformado'), ('Sellado')
      ON CONFLICT (nombre) DO NOTHING;
    `);

    await client.query('COMMIT');
    console.log('✅ Tablas creadas: universos, tipos_personaje, estados_personaje');
    console.log('✅ Tablas creadas: personajes, habilidades, objetos, grupos, dimensiones');
    console.log('✅ Estados por defecto insertados');
    console.log('🚀 Base de datos lista para usar');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Error al inicializar la base de datos:', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
};

initDatabase();
