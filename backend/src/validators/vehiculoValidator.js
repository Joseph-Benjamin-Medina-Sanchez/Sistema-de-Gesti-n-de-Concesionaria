const ESTADOS_VALIDOS = ['Disponible', 'Vendido', 'En mantenimiento'];
const PLACA_REGEX = /^[A-Z]{3}-\d{3,4}$/;
const ANIO_MINIMO = 1950;
const ANIO_MAXIMO = new Date().getFullYear() + 1;

function validarId(rawId) {
  const idStr = String(rawId ?? '').trim();
  if (!/^\d+$/.test(idStr)) {
    return { valido: false, error: 'El identificador (id) debe ser un número entero positivo.' };
  }
  const id = Number.parseInt(idStr, 10);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return { valido: false, error: 'El identificador (id) debe ser mayor que cero.' };
  }
  return { valido: true, id };
}

function validarVehiculo(payload) {
  const errores = [];

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return {
      valido: false,
      errores: ['El cuerpo de la petición debe ser un objeto JSON válido.'],
    };
  }

  const placa = typeof payload.placa === 'string' ? payload.placa.trim().toUpperCase() : '';
  const marca = typeof payload.marca === 'string' ? payload.marca.trim() : '';
  const modelo = typeof payload.modelo === 'string' ? payload.modelo.trim() : '';
  const color = typeof payload.color === 'string' ? payload.color.trim() : '';
  const estado =
    payload.estado === undefined || payload.estado === null || String(payload.estado).trim() === ''
      ? 'Disponible'
      : String(payload.estado).trim();

  const anioNum = Number(payload.anio);
  const precioNum = Number(payload.precio);

  if (!placa) {
    errores.push('La placa es obligatoria.');
  } else if (!PLACA_REGEX.test(placa)) {
    errores.push('La placa debe tener el formato AAA-123 o AAA-1234 (ej. PBA-1234).');
  }

  if (!marca) {
    errores.push('La marca es obligatoria.');
  } else if (marca.length < 2 || marca.length > 50) {
    errores.push('La marca debe tener entre 2 y 50 caracteres.');
  }

  if (!modelo) {
    errores.push('El modelo es obligatorio.');
  } else if (modelo.length < 1 || modelo.length > 60) {
    errores.push('El modelo debe tener entre 1 y 60 caracteres.');
  }

  if (payload.anio === undefined || payload.anio === null || String(payload.anio).trim() === '') {
    errores.push('El año es obligatorio.');
  } else if (!Number.isInteger(anioNum) || anioNum < ANIO_MINIMO || anioNum > ANIO_MAXIMO) {
    errores.push(`El año debe ser un número entero entre ${ANIO_MINIMO} y ${ANIO_MAXIMO}.`);
  }

  if (!color) {
    errores.push('El color es obligatorio.');
  } else if (color.length < 2 || color.length > 30) {
    errores.push('El color debe tener entre 2 y 30 caracteres.');
  }

  if (payload.precio === undefined || payload.precio === null || String(payload.precio).trim() === '') {
    errores.push('El precio es obligatorio.');
  } else if (!Number.isFinite(precioNum) || precioNum <= 0 || precioNum > 10000000) {
    errores.push('El precio debe ser un número positivo mayor a 0 y menor o igual a 10,000,000.');
  }

  if (!ESTADOS_VALIDOS.includes(estado)) {
    errores.push(`El estado debe ser uno de los siguientes: ${ESTADOS_VALIDOS.join(', ')}.`);
  }

  if (errores.length > 0) {
    return { valido: false, errores };
  }

  return {
    valido: true,
    datos: {
      placa,
      marca,
      modelo,
      anio: anioNum,
      color,
      precio: Math.round(precioNum * 100) / 100,
      estado,
    },
  };
}

module.exports = {
  ESTADOS_VALIDOS,
  PLACA_REGEX,
  ANIO_MINIMO,
  ANIO_MAXIMO,
  validarId,
  validarVehiculo,
};
