import { describe, it, expect, vi } from 'vitest';
import { AlertQueue, QueueItem } from '../../src/core/queue';

describe('AlertQueue', () => {
  it('should add items up to maxStack', () => {
    const queue = new AlertQueue();
    queue.setMaxStack(2);
    
    const show1 = vi.fn();
    const show2 = vi.fn();
    const show3 = vi.fn();
    
    queue.add({ id: '1', priority: 'normal', show: show1, close: vi.fn() });
    queue.add({ id: '2', priority: 'normal', show: show2, close: vi.fn() });
    queue.add({ id: '3', priority: 'normal', show: show3, close: vi.fn() });
    
    expect(show1).toHaveBeenCalled();
    expect(show2).toHaveBeenCalled();
    expect(show3).not.toHaveBeenCalled();
  });
  
  it('should process pending items when removed', () => {
    const queue = new AlertQueue();
    queue.setMaxStack(1);
    
    const show1 = vi.fn();
    const show2 = vi.fn();
    
    queue.add({ id: '1', priority: 'normal', show: show1, close: vi.fn() });
    queue.add({ id: '2', priority: 'normal', show: show2, close: vi.fn() });
    
    expect(show1).toHaveBeenCalled();
    expect(show2).not.toHaveBeenCalled();
    
    queue.remove('1');
    expect(show2).toHaveBeenCalled();
  });
  
  it('should handle priority', () => {
    const queue = new AlertQueue();
    queue.setMaxStack(1);
    
    const show1 = vi.fn();
    const show2 = vi.fn(); // High
    const show3 = vi.fn(); // Normal
    
    queue.add({ id: '1', priority: 'normal', show: show1, close: vi.fn() });
    
    // Add pending items
    queue.add({ id: '3', priority: 'normal', show: show3, close: vi.fn() });
    queue.add({ id: '2', priority: 'high', show: show2, close: vi.fn() });
    
    // Remove 1, 2 (high) should show before 3 (normal) even if added later
    queue.remove('1');
    
    expect(show2).toHaveBeenCalled();
    expect(show3).not.toHaveBeenCalled();
  });
  
  it('critical should displace normal', () => {
    const queue = new AlertQueue();
    queue.setMaxStack(1);
    
    const close1 = vi.fn();
    const show1 = vi.fn();
    const show2 = vi.fn();
    
    queue.add({ id: '1', priority: 'normal', show: show1, close: close1 });
    
    // Add critical
    queue.add({ id: '2', priority: 'critical', show: show2, close: vi.fn() });
    
    // 1 should be closed
    expect(close1).toHaveBeenCalled();
    // 2 should be shown (pending logic immediately triggered after manual splice or close callback)
    // In our implementation, we manually spliced active and added to pending.
    // So process() should have picked it up if we called it.
    // Wait, in implementation: `this.active.splice(victimIndex, 1); this.pending.unshift(item); this.process();`?
    // Let's check implementation.
    // Yes, `this.process()` is called at end of `add`.
    
    // However, `process` checks `active.length < maxStack`.
    // We spliced 1 out, so length is 0.
    // Then we pushed 2 to pending.
    // `process` should pick 2.
    
    // Wait, `show2` might not be called if `active` still has `1`?
    // We spliced `1`. So `active` is empty.
    // `show2` should be called.
    
    expect(show2).toHaveBeenCalled();
  });
});
