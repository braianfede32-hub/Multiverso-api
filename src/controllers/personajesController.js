import pool from '../config/database.js';

export const getAllPersonajes = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, u.nombre as nombre_universo,
             tp.nombre as nombre_tipo, ep.nombre as nombre_estado
      FROM personajes p
      JOIN universos u ON p.id_universo = u.id_universo
      JOIN tipos_personaje tp ON p.id_tipo = tp.id_tipo
      JOIN estados_personaje ep ON p.id_estado = ep.id_estado
      ORDER BY p.fecha_creacion DESC
    `);
    res.json({ success: true, data: result.rows, count: result.rows.length });
  } catch (error) {
    console.error('Error en getAllPersonajes:', error);
    res.status(500).json({ success: false, error: 'Error al obtener personajes' });
  }
};

export const getPersonajesByUniverso = async (req, res) => {
  try {
    const { id_universo } = req.params;
    const result = await pool.query(`
      SELECT p.*, u.nombre as nombre_universo,
             tp.nombre as nombre_tipo, ep.nombre as nombre_estado
      FROM personajes p
      JOIN universos u ON p.id_universo = u.id_universo
      JOIN tipos_personaje tp ON p.id_tipo = tp.id_tipo
      JOIN estados_personaje ep ON p.id_estado = ep.id_estado
      WHERE p.id_universo = $1
      ORDER BY p.nombre
    `, [id_universo]);
    res.json({ success: true, data: result.rows, count: result.rows.length });
  } catch (error) {
    console.error('Error en getPersonajesByUniverso:', error);
    res.status(500).json({ success: false, error: 'Error al obtener personajes' });
  }
};

export const getPersonajeById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT p.*, u.nombre as nombre_universo,
             tp.nombre as nombre_tipo, ep.nombre as nombre_estado
      FROM personajes p
      JOIN universos u ON p.id_universo = u.id_universo
      JOIN tipos_personaje tp ON p.id_tipo = tp.id_tipo
      JOIN estados_personaje ep ON p.id_estado = ep.id_estado
      WHERE p.id_personaje = $1
    `, [id]);
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, error: 'Personaje no encontrado' });
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error en getPersonajeById:', error);
    res.status(500).json({ success: false, error: 'Error al obtener personaje' });
  }
};

export const createPersonaje = async (req, res) => {
  try {
    const { id_universo, id_tipo, id_estado, nombre, imagen, descripcion, nivel, edad, poder } = req.body;
    if (!id_universo || !id_tipo || !id_estado || !nombre)
      return res.status(400).json({ success: false, error: 'id_universo, id_tipo, id_estado y nombre son requeridos' });

    const uCheck = await pool.query('SELECT id_universo FROM universos WHERE id_universo = $1', [id_universo]);
    if (uCheck.rows.length === 0) return res.status(404).json({ success: false, error: 'Universo no encontrado' });

    const tCheck = await pool.query('SELECT id_tipo FROM tipos_personaje WHERE id_tipo = $1', [id_tipo]);
    if (tCheck.rows.length === 0) return res.status(404).json({ success: false, error: 'Tipo de personaje no encontrado' });

    const eCheck = await pool.query('SELECT id_estado FROM estados_personaje WHERE id_estado = $1', [id_estado]);
    if (eCheck.rows.length === 0) return res.status(404).json({ success: false, error: 'Estado no encontrado' });

    const result = await pool.query(`
      INSERT INTO personajes (id_universo, id_tipo, id_estado, nombre, imagen, descripcion, nivel, edad, poder)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
    `, [id_universo, id_tipo, id_estado, nombre, imagen||null, descripcion||null, nivel||null, edad||null, poder||null]);

    res.status(201).json({ success: true, data: result.rows[0], message: 'Personaje creado exitosamente' });
  } catch (error) {
    console.error('Error en createPersonaje:', error);
    res.status(500).json({ success: false, error: 'Error al crear personaje' });
  }
};

export const updatePersonaje = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, imagen, descripcion, nivel, edad, poder, id_estado } = req.body;

    const checkResult = await pool.query('SELECT * FROM personajes WHERE id_personaje = $1', [id]);
    if (checkResult.rows.length === 0)
      return res.status(404).json({ success: false, error: 'Personaje no encontrado' });

    const cur = checkResult.rows[0];

    if (id_estado !== undefined) {
      const eCheck = await pool.query('SELECT id_estado FROM estados_personaje WHERE id_estado = $1', [id_estado]);
      if (eCheck.rows.length === 0)
        return res.status(404).json({ success: false, error: 'Estado no encontrado' });
    }

    const result = await pool.query(`
      UPDATE personajes
      SET nombre=$1, imagen=$2, descripcion=$3, nivel=$4, edad=$5, poder=$6, id_estado=$7
      WHERE id_personaje=$8 RETURNING *
    `, [
      nombre      ?? cur.nombre,
      imagen      ?? cur.imagen,
      descripcion ?? cur.descripcion,
      nivel       ?? cur.nivel,
      edad        ?? cur.edad,
      poder       ?? cur.poder,
      id_estado   ?? cur.id_estado,
      id
    ]);
    res.json({ success: true, data: result.rows[0], message: 'Personaje actualizado exitosamente' });
  } catch (error) {
    console.error('Error en updatePersonaje:', error);
    res.status(500).json({ success: false, error: 'Error al actualizar personaje' });
  }
};

export const deletePersonaje = async (req, res) => {
  try {
    const { id } = req.params;
    const check = await pool.query('SELECT id_personaje FROM personajes WHERE id_personaje = $1', [id]);
    if (check.rows.length === 0)
      return res.status(404).json({ success: false, error: 'Personaje no encontrado' });
    await pool.query('DELETE FROM personajes WHERE id_personaje = $1', [id]);
    res.json({ success: true, message: 'Personaje eliminado exitosamente' });
  } catch (error) {
    console.error('Error en deletePersonaje:', error);
    res.status(500).json({ success: false, error: 'Error al eliminar personaje' });
  }
};

// ══ HABILIDADES ══════════════════════════════════════════

export const getHabilidadesByPersonaje = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM habilidades WHERE id_personaje = $1', [id]);
    res.json({ success: true, data: result.rows, count: result.rows.length });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error al obtener habilidades' });
  }
};

export const createHabilidad = async (req, res) => {
  try {
    const id_personaje = req.params.id;
    const { nombre, descripcion, tipo, poder } = req.body;
    if (!nombre) return res.status(400).json({ success: false, error: 'nombre es requerido' });

    const check = await pool.query('SELECT id_personaje FROM personajes WHERE id_personaje = $1', [id_personaje]);
    if (check.rows.length === 0) return res.status(404).json({ success: false, error: 'Personaje no encontrado' });

    const result = await pool.query(
      'INSERT INTO habilidades (id_personaje, nombre, descripcion, tipo, poder) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [id_personaje, nombre, descripcion||null, tipo||null, poder||null]
    );
    res.status(201).json({ success: true, data: result.rows[0], message: 'Habilidad creada exitosamente' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error al crear habilidad' });
  }
};

// ══ OBJETOS ══════════════════════════════════════════════

export const getObjetosByPersonaje = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM objetos WHERE id_personaje = $1', [id]);
    res.json({ success: true, data: result.rows, count: result.rows.length });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error al obtener objetos' });
  }
};

export const createObjeto = async (req, res) => {
  try {
    const id_personaje = req.params.id;
    const { nombre, imagen, descripcion, categoria, rareza } = req.body;
    if (!nombre) return res.status(400).json({ success: false, error: 'nombre es requerido' });

    const check = await pool.query('SELECT id_personaje FROM personajes WHERE id_personaje = $1', [id_personaje]);
    if (check.rows.length === 0) return res.status(404).json({ success: false, error: 'Personaje no encontrado' });

    const result = await pool.query(
      'INSERT INTO objetos (id_personaje, nombre, imagen, descripcion, categoria, rareza) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [id_personaje, nombre, imagen||null, descripcion||null, categoria||null, rareza||null]
    );
    res.status(201).json({ success: true, data: result.rows[0], message: 'Objeto creado exitosamente' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error al crear objeto' });
  }
};

// ══ GRUPOS (usa tabla intermedia personaje_grupos) ════════

export const getGruposByPersonaje = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT g.* FROM grupos g
      JOIN personaje_grupos pg ON pg.id_grupo = g.id_grupo
      WHERE pg.id_personaje = $1
    `, [id]);
    res.json({ success: true, data: result.rows, count: result.rows.length });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error al obtener grupos' });
  }
};

// Crear grupo y asignarlo al personaje en la tabla intermedia
export const createGrupo = async (req, res) => {
  const client = await pool.connect();
  try {
    const id_personaje = req.params.id;
    const { nombre, imagen, objetivo, descripcion } = req.body;
    if (!nombre) return res.status(400).json({ success: false, error: 'nombre es requerido' });

    const check = await client.query('SELECT id_personaje FROM personajes WHERE id_personaje = $1', [id_personaje]);
    if (check.rows.length === 0) return res.status(404).json({ success: false, error: 'Personaje no encontrado' });

    await client.query('BEGIN');

    // Insertar el grupo
    const grupoResult = await client.query(
      'INSERT INTO grupos (nombre, imagen, objetivo, descripcion) VALUES ($1,$2,$3,$4) RETURNING *',
      [nombre, imagen||null, objetivo||null, descripcion||null]
    );
    const grupo = grupoResult.rows[0];

    // Crear relación en tabla intermedia
    await client.query(
      'INSERT INTO personaje_grupos (id_personaje, id_grupo) VALUES ($1,$2)',
      [id_personaje, grupo.id_grupo]
    );

    await client.query('COMMIT');
    res.status(201).json({ success: true, data: grupo, message: 'Grupo creado y asignado exitosamente' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error en createGrupo:', error);
    res.status(500).json({ success: false, error: 'Error al crear grupo' });
  } finally {
    client.release();
  }
};

// Asignar grupo existente a un personaje
export const asignarGrupo = async (req, res) => {
  try {
    const id_personaje = req.params.id;
    const { id_grupo } = req.body;
    if (!id_grupo) return res.status(400).json({ success: false, error: 'id_grupo es requerido' });

    await pool.query(
      'INSERT INTO personaje_grupos (id_personaje, id_grupo) VALUES ($1,$2) ON CONFLICT DO NOTHING',
      [id_personaje, id_grupo]
    );
    res.status(201).json({ success: true, message: 'Grupo asignado al personaje' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error al asignar grupo' });
  }
};
