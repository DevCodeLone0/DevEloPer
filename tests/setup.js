// Mock de nerdamer para testing
const mockNerdamer = {
  text: () => mockNerdamer,
  toTeX: () => 'mock-latex',
  evaluate: () => mockNerdamer,
  toString: () => 'mock-result',
  expand: () => mockNerdamer,
};

global.nerdamer = function(expr) {
  return mockNerdamer;
};
global.nerdamer.text = () => mockNerdamer;
global.nerdamer.toTeX = () => 'mock-latex';
global.nerdamer.evaluate = () => mockNerdamer;
global.nerdamer.toString = () => 'mock-result';
global.nerdamer.expand = () => mockNerdamer;

// Mock para integrate y defint
global.nerdamer.integrate = () => mockNerdamer;
global.nerdamer.defint = () => mockNerdamer;