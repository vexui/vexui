export interface HistoryEntry {
  id: string;
  type: string;
  title?: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

export class HistoryManager {
  private entries: HistoryEntry[] = [];
  private limit = 100;
  private storageKey = 'vex_history';

  constructor() {
    this.load();
  }

  public add(entry: Omit<HistoryEntry, 'timestamp' | 'read'>) {
    const fullEntry: HistoryEntry = {
      ...entry,
      timestamp: new Date(),
      read: false
    };
    
    this.entries.unshift(fullEntry);
    if (this.entries.length > this.limit) {
      this.entries = this.entries.slice(0, this.limit);
    }
    this.save();
  }

  public get(): HistoryEntry[] {
    return this.entries;
  }

  public clear() {
    this.entries = [];
    this.save();
  }

  public markAllRead() {
    this.entries.forEach(e => e.read = true);
    this.save();
  }

  public markRead(id: string) {
    const entry = this.entries.find(e => e.id === id);
    if (entry) {
      entry.read = true;
      this.save();
    }
  }
  
  // Basic implementation of open - renders a dropdown
  public open(anchorSelector: string) {
    if (typeof document === 'undefined') return;
    
    const anchor = document.querySelector(anchorSelector);
    if (!anchor) {
      console.warn(`VexUI: History anchor ${anchorSelector} not found`);
      return;
    }

    // Remove existing if any
    const existing = document.getElementById('vex-history-dropdown');
    if (existing) existing.remove();

    const dropdown = document.createElement('div');
    dropdown.id = 'vex-history-dropdown';
    dropdown.className = 'vex-history-dropdown';
    
    // Position it relative to anchor
    const rect = anchor.getBoundingClientRect();
    dropdown.style.position = 'absolute';
    dropdown.style.top = `${rect.bottom + 8 + window.scrollY}px`;
    dropdown.style.left = `${rect.left + window.scrollX}px`;
    dropdown.style.zIndex = '9999';
    
    // Content
    const list = this.entries.map(e => `
      <div class="vex-hist-item ${e.read ? 'read' : 'unread'}" data-id="${e.id}">
        <div class="vex-hist-icon ${e.type}"></div>
        <div class="vex-hist-content">
          <div class="vex-hist-title">${e.title || e.type}</div>
          <div class="vex-hist-msg">${e.message}</div>
          <div class="vex-hist-time">${e.timestamp.toLocaleTimeString()}</div>
        </div>
      </div>
    `).join('') || '<div class="vex-hist-empty">No notifications</div>';

    dropdown.innerHTML = `
      <div class="vex-hist-header">
        <span>Notifications</span>
        <button id="vex-hist-clear">Clear</button>
      </div>
      <div class="vex-hist-list">${list}</div>
    `;

    document.body.appendChild(dropdown);
    
    // Close on click outside
    const closeHandler = (e: MouseEvent) => {
      if (!dropdown.contains(e.target as Node) && e.target !== anchor) {
        dropdown.remove();
        document.removeEventListener('click', closeHandler);
      }
    };
    setTimeout(() => document.addEventListener('click', closeHandler), 0);
    
    // Clear handler
    dropdown.querySelector('#vex-hist-clear')?.addEventListener('click', () => {
      this.clear();
      dropdown.remove();
    });
  }

  private save() {
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(this.storageKey, JSON.stringify(this.entries));
      } catch (e) {
        // ignore quota errors
      }
    }
  }

  private load() {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        try {
          this.entries = JSON.parse(stored, (key, value) => {
             if (key === 'timestamp') return new Date(value);
             return value;
          });
        } catch (e) {
          console.error('Failed to load VexUI history', e);
        }
      }
    }
  }
}

export const historyManager = new HistoryManager();
