export type Priority = 'critical' | 'high' | 'normal' | 'low';

export interface QueueItem {
  id: string;
  priority: Priority;
  show: () => void;
  close: () => void;
}

export class AlertQueue {
  private active: QueueItem[] = [];
  private pending: QueueItem[] = [];
  private maxStack: number = 5;

  public setMaxStack(max: number) {
    this.maxStack = max;
  }

  public add(item: QueueItem) {
    // If we have space, show immediately
    if (this.active.length < this.maxStack) {
      this.active.push(item);
      item.show();
      return;
    }

    // If full, check priority
    if (item.priority === 'critical') {
      // Find the oldest item with lower priority
      // We sort active by arrival (index) and filter by priority < critical
      const victimIndex = this.active.findIndex(i => this.getPriorityValue(i.priority) < this.getPriorityValue('critical'));
      
      if (victimIndex !== -1) {
        const victim = this.active[victimIndex];
        victim.close();
        
        // Optimistically remove from active to allow immediate show of critical alert
        this.active.splice(victimIndex, 1);
        
        this.pending.unshift(item);
      } else {
        this.pending.unshift(item);
      }
    } else if (item.priority === 'high') {
      // Enqueue at front of pending
      this.pending.unshift(item);
    } else {
      // Enqueue at end
      this.pending.push(item);
    }
    
    // Sort pending to ensure high/critical are always first if multiple are waiting
    this.sortPending();
    this.process();
  }

  public remove(id: string) {
    const index = this.active.findIndex(i => i.id === id);
    if (index !== -1) {
      this.active.splice(index, 1);
      this.process();
    }
  }

  private process() {
    if (this.active.length < this.maxStack && this.pending.length > 0) {
      const next = this.pending.shift();
      if (next) {
        this.active.push(next);
        next.show();
      }
    }
  }
  
  private sortPending() {
    this.pending.sort((a, b) => this.getPriorityValue(b.priority) - this.getPriorityValue(a.priority));
  }

  private getPriorityValue(p: Priority): number {
    switch (p) {
      case 'critical': return 4;
      case 'high': return 3;
      case 'normal': return 2;
      case 'low': return 1;
      default: return 2;
    }
  }
}
