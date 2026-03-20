import { STORAGE_KEY, MAX_HISTORY_ITEMS } from '../utils/constants.js';

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function getHistory() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveCalculation(calculation) {
  const history = getHistory();
  const entry = {
    id: generateId(),
    ...calculation,
    timestamp: new Date().toISOString()
  };

  history.unshift(entry);

  if (history.length > MAX_HISTORY_ITEMS) {
    history.pop();
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  return entry;
}

export function deleteCalculation(id) {
  const history = getHistory();
  const filtered = history.filter(item => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return filtered;
}

export function clearHistory() {
  localStorage.removeItem(STORAGE_KEY);
  return [];
}
