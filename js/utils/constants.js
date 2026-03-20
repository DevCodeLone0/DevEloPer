export const STRUCTURES = {
  CYLINDRICAL_RESERVOIR: 'cylindrical-reservoir',
  RECTANGULAR_CHANNEL: 'rectangular-channel',
  VERTICAL_TANK: 'vertical-tank'
};

export const STRUCTURE_INFO = {
  [STRUCTURES.CYLINDRICAL_RESERVOIR]: {
    name: 'Embalse Cilíndrico',
    icon: 'reservoir',
    formula: 'V = π × r² × h',
    dimensions: ['radio', 'altura']
  },
  [STRUCTURES.RECTANGULAR_CHANNEL]: {
    name: 'Canal Rectangular',
    icon: 'channel',
    formula: 'V = l × a × h',
    dimensions: ['longitud', 'ancho', 'altura']
  },
  [STRUCTURES.VERTICAL_TANK]: {
    name: 'Tanque Vertical',
    icon: 'tank',
    formula: 'V = π × r² × h',
    dimensions: ['radio', 'altura']
  }
};

export const UNITS = {
  CUBIC_METERS: { key: 'm3', label: 'm³', factor: 1 },
  CUBIC_FEET: { key: 'ft3', label: 'ft³', factor: 35.3147 }
};

export const STORAGE_KEY = 'hidraulicalc_history';
export const MAX_HISTORY_ITEMS = 50;
export const PI = Math.PI;
