import '@testing-library/jest-dom/vitest';

class RO {
  observe() {}
  unobserve() {}
  disconnect() {}
}
// @ts-ignore
global.ResizeObserver = global.ResizeObserver || RO;

const originalGetBoundingClientRect = Element.prototype.getBoundingClientRect;
Element.prototype.getBoundingClientRect = function () {
  return {
    width: 800,
    height: 600,
    top: 0,
    left: 0,
    bottom: 600,
    right: 800,
    x: 0,
    y: 0,
    toJSON: () => ''
  } as DOMRect;
};

if (import.meta && (import.meta as any).hot) {
  (import.meta as any).hot.on('dispose', () => {
    Element.prototype.getBoundingClientRect = originalGetBoundingClientRect;
  });
}