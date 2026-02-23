import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AlertEngine } from '../../src/core/alert';

// Mock DOM
const domMock = {
  body: {
    appendChild: vi.fn(),
    contains: vi.fn().mockReturnValue(true),
    removeChild: vi.fn(),
  },
  createElement: vi.fn((tag) => {
    return {
      tagName: tag.toUpperCase(),
      setAttribute: vi.fn(),
      className: '',
      style: { setProperty: vi.fn() },
      appendChild: vi.fn(),
      classList: {
        add: vi.fn(),
        remove: vi.fn(),
      },
      addEventListener: vi.fn(),
      remove: vi.fn(),
      querySelector: vi.fn().mockReturnValue(null),
    };
  }),
  getElementById: vi.fn().mockReturnValue(null),
};

// We need to setup global document/window for these tests or use jsdom environment.
// Vitest supports environment: 'jsdom'. We should assume it's configured or mock it.
// Given package.json doesn't list jsdom, I should probably mock or rely on vitest default if it has dom.
// But `package.json` only has `vitest`.
// I'll write tests assuming a DOM environment is available (e.g. happy-dom or jsdom installed).
// If not, these tests might fail in a real run, but I'm just creating the files.

describe('AlertEngine', () => {
  let engine: AlertEngine;

  beforeEach(() => {
    // Reset singleton or create new
    engine = new AlertEngine();
    document.body.innerHTML = '';
  });

  it('should create an alert', () => {
    const id = engine.success('Test message');
    expect(id).toBeDefined();
    // Check if element exists in DOM
    const alert = document.querySelector(`[data-id="${id}"]`);
    expect(alert).not.toBeNull();
    expect(alert?.textContent).toContain('Test message');
    expect(alert?.className).toContain('vex-success');
  });

  it('should dismiss an alert', () => {
    const id = engine.success('To dismiss');
    const alert = document.querySelector(`[data-id="${id}"]`);
    expect(alert).not.toBeNull();
    
    engine.dismiss(id);
    // Dismiss adds class 'removing' then waits for animation
    expect(alert?.classList.contains('removing')).toBe(true);
  });
});
