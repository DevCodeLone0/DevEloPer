import { PI, STRUCTURES, UNITS } from '../utils/constants.js';

export function calculateVolume(type, dimensions, unit = UNITS.CUBIC_METERS.key) {
  // Validar que dimensions sea un objeto
  if (!dimensions || typeof dimensions !== 'object') {
    throw new Error('Dimensiones inválidas: el objeto de dimensiones es requerido');
  }

  // Validar dimensiones según el tipo de estructura
  if (type === STRUCTURES.CYLINDRICAL_RESERVOIR || type === STRUCTURES.VERTICAL_TANK) {
    if (dimensions.radio === undefined || dimensions.altura === undefined) {
      throw new Error('Dimensiones inválidas: radio y altura son requeridos');
    }
    if (typeof dimensions.radio !== 'number' || typeof dimensions.altura !== 'number') {
      throw new Error('Dimensiones inválidas: radio y altura deben ser números');
    }
    if (dimensions.radio <= 0 || dimensions.altura <= 0) {
      throw new Error('Dimensiones inválidas: radio y altura deben ser positivos');
    }
  } else if (type === STRUCTURES.RECTANGULAR_CHANNEL) {
    if (dimensions.longitud === undefined || dimensions.ancho === undefined || dimensions.altura === undefined) {
      throw new Error('Dimensiones inválidas: longitud, ancho y altura son requeridos');
    }
    if (typeof dimensions.longitud !== 'number' || typeof dimensions.ancho !== 'number' || typeof dimensions.altura !== 'number') {
      throw new Error('Dimensiones inválidas: longitud, ancho y altura deben ser números');
    }
    if (dimensions.longitud <= 0 || dimensions.ancho <= 0 || dimensions.altura <= 0) {
      throw new Error('Dimensiones inválidas: todas las dimensiones deben ser positivas');
    }
  }

  let volume;

  switch (type) {
    case STRUCTURES.CYLINDRICAL_RESERVOIR:
    case STRUCTURES.VERTICAL_TANK:
      volume = PI * Math.pow(dimensions.radio, 2) * dimensions.altura;
      break;

    case STRUCTURES.RECTANGULAR_CHANNEL:
      volume = dimensions.longitud * dimensions.ancho * dimensions.altura;
      break;

    default:
      throw new Error('Tipo de estructura no soportado');
  }

  const convertedVolume = unit === UNITS.CUBIC_FEET.key
    ? volume * UNITS.CUBIC_FEET.factor
    : volume;

  return {
    original: parseFloat(volume.toFixed(2)),
    converted: parseFloat(convertedVolume.toFixed(2)),
    unit
  };
}

export function getConversion(volumeM3, targetUnit) {
  if (targetUnit === UNITS.CUBIC_FEET.key) {
    return parseFloat((volumeM3 * UNITS.CUBIC_FEET.factor).toFixed(2));
  }
  return volumeM3;
}
