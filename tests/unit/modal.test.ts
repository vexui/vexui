import { describe, it, expect, beforeEach } from 'vitest';
import { ModalEngine } from '../../src/core/modal';

describe('ModalEngine', () => {
  let engine: ModalEngine;

  beforeEach(() => {
    engine = new ModalEngine();
    document.body.innerHTML = '';
  });

  it('should open a confirm modal', async () => {
    const promise = engine.confirm({ title: 'Confirm me' });
    
    const modal = document.querySelector('.vex-modal');
    expect(modal).not.toBeNull();
    expect(modal?.textContent).toContain('Confirm me');
    
    // Simulate click on confirm
    const btn = document.querySelector('.modal-btn.warning') as HTMLButtonElement; // default type is warning for confirm
    expect(btn).not.toBeNull();
    
    btn.click();
    
    const result = await promise;
    expect(result).toBe(true);
  });

  it('should resolve false on cancel', async () => {
    const promise = engine.confirm({ title: 'Cancel me' });
    
    const btn = document.querySelector('.modal-btn.cancel') as HTMLButtonElement;
    btn.click();
    
    const result = await promise;
    expect(result).toBe(false);
  });
});
