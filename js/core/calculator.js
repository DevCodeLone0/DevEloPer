import { PI, STRUCTURES, UNITS } from '../utils/constants.js';

export function calculateVolume(type, dimensions, unit = UNITS.CUBIC_METERS.key) {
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
