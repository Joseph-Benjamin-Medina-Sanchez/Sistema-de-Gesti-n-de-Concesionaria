const { pool } = require('../db/database');
const { validarId, validarVehiculo, ESTADOS_VALIDOS } = require('../validators/vehiculoValidator');

async function listarVehiculos(req, res, next) {
  try {
    const { buscar, estado } = req.query;

    const condiciones = [];
    const parametros = [];

    if (estado && String(estado).trim() !== '' && String(estado).trim() !== 'Todos') {
      const estadoLimpio = String(estado).trim();
      if (!ESTADOS_VALIDOS.includes(estadoLimpio)) {
        return res.status(400).json({
          ok: false,
          mensaje: 'Parámetro de filtro inválido.',
          errores: [`El estado debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}.`],
        });
      }
      parametros.push(estadoLimpio);
      condiciones.push(`estado = $${parametros.length}`);
    }

    if (buscar && String(buscar).trim() !== '') {
      parametros.push(`%${String(buscar).trim()}%`);
      const idx = parametros.length;
      condiciones.push(
        `(placa ILIKE $${idx} OR marca ILIKE $${idx} OR modelo ILIKE $${idx} OR color ILIKE $${idx})`
      );
    }

    const whereClause = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
    const sql = `SELECT * FROM vehiculos ${whereClause} ORDER BY id DESC`;
    const { rows } = await pool.query(sql, parametros);

    return res.status(200).json({
      ok: true,
      total: rows.length,
      data: rows,
    });
  } catch (error) {
    return next(error);
  }
}

async function obtenerVehiculoPorId(req, res, next) {
  try {
    const validacionId = validarId(req.params.id);
    if (!validacionId.valido) {
      return res.status(400).json({
        ok: false,
        mensaje: validacionId.error,
      });
    }

    const { rows } = await pool.query('SELECT * FROM vehiculos WHERE id = $1', [validacionId.id]);
    const vehiculo = rows[0];

    if (!vehiculo) {
      return res.status(404).json({
        ok: false,
        mensaje: `No se encontró un vehículo con el identificador ${validacionId.id}.`,
      });
    }

    return res.status(200).json({
      ok: true,
      data: vehiculo,
    });
  } catch (error) {
    return next(error);
  }
}

async function crearVehiculo(req, res, next) {
  try {
    const resultado = validarVehiculo(req.body);
    if (!resultado.valido) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Los datos enviados contienen errores de validación.',
        errores: resultado.errores,
      });
    }

    const { placa, marca, modelo, anio, color, precio, estado } = resultado.datos;

    const existente = await pool.query('SELECT id FROM vehiculos WHERE placa = $1', [placa]);
    if (existente.rows.length > 0) {
      return res.status(409).json({
        ok: false,
        mensaje: `Ya existe un vehículo registrado con la placa ${placa}.`,
        errores: [`La placa ${placa} ya se encuentra registrada.`],
      });
    }

    const { rows } = await pool.query(
      `INSERT INTO vehiculos (placa, marca, modelo, anio, color, precio, estado)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [placa, marca, modelo, anio, color, precio, estado]
    );

    return res.status(201).json({
      ok: true,
      mensaje: 'Vehículo registrado correctamente.',
      data: rows[0],
    });
  } catch (error) {
    if (error && error.code === '23505') {
      return res.status(409).json({
        ok: false,
        mensaje: 'La placa ingresada ya se encuentra registrada.',
      });
    }
    return next(error);
  }
}

async function actualizarVehiculo(req, res, next) {
  try {
    const validacionId = validarId(req.params.id);
    if (!validacionId.valido) {
      return res.status(400).json({
        ok: false,
        mensaje: validacionId.error,
      });
    }

    const existente = await pool.query('SELECT * FROM vehiculos WHERE id = $1', [validacionId.id]);
    if (existente.rows.length === 0) {
      return res.status(404).json({
        ok: false,
        mensaje: `No se encontró un vehículo con el identificador ${validacionId.id}.`,
      });
    }

    const resultado = validarVehiculo(req.body);
    if (!resultado.valido) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Los datos enviados contienen errores de validación.',
        errores: resultado.errores,
      });
    }

    const { placa, marca, modelo, anio, color, precio, estado } = resultado.datos;

    const placaDuplicada = await pool.query(
      'SELECT id FROM vehiculos WHERE placa = $1 AND id <> $2',
      [placa, validacionId.id]
    );
    if (placaDuplicada.rows.length > 0) {
      return res.status(409).json({
        ok: false,
        mensaje: `La placa ${placa} ya pertenece a otro vehículo registrado.`,
        errores: [`La placa ${placa} ya está en uso por otro registro.`],
      });
    }

    const { rows } = await pool.query(
      `UPDATE vehiculos
       SET placa = $1, marca = $2, modelo = $3, anio = $4, color = $5, precio = $6, estado = $7
       WHERE id = $8
       RETURNING *`,
      [placa, marca, modelo, anio, color, precio, estado, validacionId.id]
    );

    return res.status(200).json({
      ok: true,
      mensaje: 'Vehículo actualizado correctamente.',
      data: rows[0],
    });
  } catch (error) {
    if (error && error.code === '23505') {
      return res.status(409).json({
        ok: false,
        mensaje: 'La placa ingresada ya pertenece a otro vehículo.',
      });
    }
    return next(error);
  }
}

async function eliminarVehiculo(req, res, next) {
  try {
    const validacionId = validarId(req.params.id);
    if (!validacionId.valido) {
      return res.status(400).json({
        ok: false,
        mensaje: validacionId.error,
      });
    }

    const { rows } = await pool.query('DELETE FROM vehiculos WHERE id = $1 RETURNING *', [
      validacionId.id,
    ]);
    const eliminado = rows[0];

    if (!eliminado) {
      return res.status(404).json({
        ok: false,
        mensaje: `No se encontró un vehículo con el identificador ${validacionId.id}.`,
      });
    }

    return res.status(200).json({
      ok: true,
      mensaje: 'Vehículo eliminado correctamente.',
      data: eliminado,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listarVehiculos,
  obtenerVehiculoPorId,
  crearVehiculo,
  actualizarVehiculo,
  eliminarVehiculo,
};
