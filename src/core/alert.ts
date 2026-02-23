import { AlertQueue, QueueItem } from './queue';
import { historyManager } from './history';
import { setupAlertA11y } from './a11y';
import { themeManager, ThemeTokens } from './theme';

export interface AlertAction {
  label: string;
  variant?: 'primary' | 'danger' | 'default';
  onClick?: (close: () => void) => void;
}

export interface AlertOptions {
  type?: 'success' | 'error' | 'warning' | 'info' | 'neutral' | 'loading' | 'upload';
  title?: string;
  message: string;
  duration?: number; // ms, 0 = permanent
  dismissible?: boolean;
  icon?: string | null;
  progress?: boolean; // time bar
  actions?: AlertAction[];
  priority?: 'critical' | 'high' | 'normal' | 'low';
  position?: 'top' | 'bottom';
  align?: 'center' | 'left' | 'right';
  animate?: 'slide' | 'fade' | 'scale' | 'bounce';
  maxStack?: number;
  theme?: Partial<ThemeTokens>;
  onClose?: () => void;
  // Internal/Advanced
  renderer?: 'fixed' | 'inline' | 'attach';
  selector?: string | HTMLElement;
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'auto';
  // Upload specific
  total?: number;
}

export class AlertEngine {
  private queue = new AlertQueue();
  private activeAlerts = new Map<string, { element: HTMLElement, options: AlertOptions }>();

  constructor() {
    // Lazy init
  }

  // Public API methods
  public success(message: string, opts?: Partial<AlertOptions>) { return this.create({ ...opts, type: 'success', message }); }
  public error(message: string, opts?: Partial<AlertOptions>) { return this.create({ ...opts, type: 'error', message }); }
  public warning(message: string, opts?: Partial<AlertOptions>) { return this.create({ ...opts, type: 'warning', message }); }
  public info(message: string, opts?: Partial<AlertOptions>) { return this.create({ ...opts, type: 'info', message }); }
  public neutral(message: string, opts?: Partial<AlertOptions>) { return this.create({ ...opts, type: 'neutral', message }); }
  public loading(message: string, opts?: Partial<AlertOptions>) { return this.create({ ...opts, type: 'loading', message, duration: 0 }); }
  
  public upload(message: string, opts?: Partial<AlertOptions>) {
    return this.create({ ...opts, type: 'loading', message, duration: 0, icon: 'upload' });
  }

  public inline(selector: string | HTMLElement, opts: AlertOptions) {
    return this.create({ ...opts, renderer: 'inline', selector });
  }

  public fixed(opts: AlertOptions) {
    return this.create({ ...opts, renderer: 'fixed' });
  }

  public attach(selector: string | HTMLElement, opts: AlertOptions) {
    return this.create({ ...opts, renderer: 'attach', selector });
  }
  
  public show(opts: AlertOptions) {
    return this.create(opts);
  }

  // Main create method
  private create(opts: AlertOptions): string {
    const id = this.generateId();
    const fullOpts = this.processOptions(opts);
    
    // Add to queue
    this.queue.add({
      id,
      priority: fullOpts.priority || 'normal',
      show: () => this.render(id, fullOpts),
      close: () => this.dismiss(id)
    });

    // Log to history
    historyManager.add({
      id,
      type: fullOpts.type || 'info',
      title: fullOpts.title,
      message: fullOpts.message
    });

    return id;
  }

  private processOptions(opts: AlertOptions): AlertOptions {
    return {
      type: 'info',
      duration: 6000,
      dismissible: true,
      position: 'top',
      align: 'center',
      animate: 'slide',
      priority: 'normal',
      maxStack: 5,
      progress: true,
      ...opts
    };
  }

  private render(id: string, opts: AlertOptions) {
    if (typeof document === 'undefined') return;

    // Create element
    const el = document.createElement('div');
    el.setAttribute('data-id', id);
    el.className = `vex-alert vex-${opts.type}`;
    setupAlertA11y(el, opts.priority || 'normal');
    
    // Icon
    const iconEl = document.createElement('div');
    iconEl.className = 'vx-icon';
    if (opts.type === 'loading') {
       iconEl.innerHTML = '<div class="vx-spinner"></div>';
    } else {
       iconEl.innerHTML = this.getIcon(opts.type || 'info', opts.icon);
    }
    el.appendChild(iconEl);

    // Body
    const body = document.createElement('div');
    body.className = 'vx-body';
    
    if (opts.title) {
      const title = document.createElement('div');
      title.className = 'vx-title';
      title.textContent = opts.title;
      body.appendChild(title);
    }

    const msg = document.createElement('div');
    msg.className = 'vx-msg';
    msg.textContent = opts.message;
    body.appendChild(msg);

    // Actions
    if (opts.actions && opts.actions.length > 0) {
      const actionsEl = document.createElement('div');
      actionsEl.className = 'vx-actions';
      opts.actions.forEach(action => {
        const btn = document.createElement('button');
        btn.className = `vx-act-btn vx-${action.variant || 'default'}`;
        btn.textContent = action.label;
        btn.onclick = (e) => {
          e.stopPropagation();
          if (action.onClick) action.onClick(() => this.dismiss(id));
          else this.dismiss(id);
        };
        actionsEl.appendChild(btn);
      });
      body.appendChild(actionsEl);
    }
    el.appendChild(body);

    // Close button
    if (opts.dismissible) {
      const closeBtn = document.createElement('button');
      closeBtn.className = 'vx-close';
      closeBtn.ariaLabel = 'Fechar';
      closeBtn.innerHTML = '✕';
      closeBtn.onclick = (e) => {
        e.stopPropagation();
        this.dismiss(id);
      };
      el.appendChild(closeBtn);
    }

    // Progress bar (duration)
    if (opts.progress && opts.duration && opts.duration > 0) {
      const prog = document.createElement('div');
      prog.className = 'vx-progress';
      prog.style.animationDuration = `${opts.duration}ms`;
      el.appendChild(prog);
    }
    
    // Upload progress placeholder
    if (opts.type === 'loading' && opts.icon === 'upload') {
       const upProg = document.createElement('div');
       upProg.className = 'vx-upload-bar';
       // hidden initially until updated
       el.appendChild(upProg);
    }

    // Theme overrides
    if (opts.theme) {
      Object.entries(opts.theme).forEach(([k, v]) => {
        if (v) el.style.setProperty(k, v);
      });
    }

    // Mount
    this.mount(el, opts);
    this.activeAlerts.set(id, { element: el, options: opts });

    // Auto dismiss
    if (opts.duration && opts.duration > 0) {
      setTimeout(() => this.dismiss(id), opts.duration);
    }
  }

  private mount(el: HTMLElement, opts: AlertOptions) {
    if (opts.renderer === 'inline' && opts.selector) {
      const container = typeof opts.selector === 'string' 
        ? document.querySelector(opts.selector) 
        : opts.selector;
      if (container instanceof HTMLElement) {
        // Remove previous if needed? Prompt: "Alerts inline removem o anterior do mesmo container antes de inserir"
        const existing = container.querySelector('.vex-alert');
        if (existing) existing.remove();
        container.appendChild(el);
      }
    } else if (opts.renderer === 'attach' && opts.selector) {
      const target = typeof opts.selector === 'string' 
        ? document.querySelector(opts.selector) 
        : opts.selector;
        
      if (target instanceof HTMLElement) {
         document.body.appendChild(el);
         this.positionAttached(el, target, opts.placement || 'top');
         // Handle resize?
      }
    } else {
      // Fixed
      const pos = opts.position || 'top';
      let container = document.getElementById(`vex-fixed-${pos}`);
      if (!container) {
        container = document.createElement('div');
        container.id = `vex-fixed-${pos}`;
        container.className = 'vex-fixed-container'; // For easier styling if needed
        // Inline styles for zero-config
        container.style.position = 'fixed';
        container.style.zIndex = '9000';
        container.style.display = 'flex';
        container.style.flexDirection = 'column';
        container.style.gap = '10px';
        container.style.pointerEvents = 'none';
        container.style.width = '100%';
        container.style.maxWidth = '420px';
        container.style.left = '50%';
        container.style.transform = 'translateX(-50%)';
        
        if (pos === 'top') {
           container.style.top = '20px';
        } else {
           container.style.bottom = '20px';
        }
        document.body.appendChild(container);
      }
      
      el.style.pointerEvents = 'all';
      
      if (pos === 'top') {
        container.appendChild(el);
      } else {
        // For bottom, usually we want new items at the bottom pushing up, or at top of stack?
        // Standard toast behavior: append.
        container.appendChild(el);
      }
    }
  }
  
  private positionAttached(el: HTMLElement, target: HTMLElement, placement: string) {
    const rect = target.getBoundingClientRect();
    const elRect = el.getBoundingClientRect(); // Might be 0 if not rendered yet
    
    el.style.position = 'absolute';
    el.style.zIndex = '9000';
    el.style.width = 'max-content';
    el.style.maxWidth = '300px';
    
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    
    // Simple positioning logic
    let top = 0;
    let left = 0;
    
    // We might need to wait for render to get el width/height
    // For now, approximate or assume loaded
    
    switch (placement) {
      case 'top':
        top = rect.top + scrollY - el.offsetHeight - 8;
        left = rect.left + scrollX + (rect.width - el.offsetWidth) / 2;
        break;
      case 'bottom':
        top = rect.bottom + scrollY + 8;
        left = rect.left + scrollX + (rect.width - el.offsetWidth) / 2;
        break;
      // ... others
      default: // auto/top
        top = rect.top + scrollY - 50; // approximate
        left = rect.left + scrollX;
    }
    
    el.style.top = `${top}px`;
    el.style.left = `${left}px`;
  }

  public dismiss(id: string) {
    const alert = this.activeAlerts.get(id);
    if (alert) {
      const { element, options } = alert;
      element.classList.add('removing');
      
      const onRemove = () => {
        if (element.parentNode) element.parentNode.removeChild(element);
        this.activeAlerts.delete(id);
        this.queue.remove(id);
        if (options.onClose) options.onClose();
      };

      element.addEventListener('animationend', onRemove);
      // Fallback
      setTimeout(() => {
        if (this.activeAlerts.has(id)) onRemove();
      }, 400);
    }
  }

  public dismissAll(filter?: { type?: string, position?: string }) {
    // Collect IDs first to avoid iteration issues
    const idsToRemove: string[] = [];
    this.activeAlerts.forEach((val, id) => {
      if (filter) {
        if (filter.type && val.options.type !== filter.type) return;
        if (filter.position && val.options.position !== filter.position) return;
      }
      idsToRemove.push(id);
    });
    idsToRemove.forEach(id => this.dismiss(id));
  }

  public update(id: string, opts: Partial<AlertOptions>) {
    const alert = this.activeAlerts.get(id);
    if (!alert) return;
    
    const { element, options } = alert;
    const newOpts = { ...options, ...opts };
    
    // Update classes
    if (opts.type && opts.type !== options.type) {
      element.classList.remove(`vex-${options.type}`);
      element.classList.add(`vex-${opts.type}`);
      
      const iconEl = element.querySelector('.vx-icon');
      if (iconEl) {
         if (opts.type === 'loading') {
            iconEl.innerHTML = '<div class="vx-spinner"></div>';
         } else {
            iconEl.innerHTML = this.getIcon(opts.type, opts.icon);
         }
      }
    }
    
    if (opts.message) {
      const msgEl = element.querySelector('.vx-msg');
      if (msgEl) msgEl.textContent = opts.message;
    }
    
    if (opts.title) {
       let titleEl = element.querySelector('.vx-title');
       if (!titleEl) {
         titleEl = document.createElement('div');
         titleEl.className = 'vx-title';
         element.querySelector('.vx-body')?.prepend(titleEl);
       }
       if (titleEl) titleEl.textContent = opts.title;
    }
    
    this.activeAlerts.set(id, { element, options: newOpts });
  }
  
  public progress(id: string, value: number | { loaded: number, total: number }) {
    const alert = this.activeAlerts.get(id);
    if (!alert) return;
    
    let percent = 0;
    if (typeof value === 'number') percent = value;
    else if (value.total > 0) percent = (value.loaded / value.total) * 100;
    
    let prog = alert.element.querySelector('.vx-upload-prog') as HTMLElement;
    if (!prog) {
      const wrapper = document.createElement('div');
      wrapper.className = 'vx-upload-bar';
      // Style needs to be defined in CSS or here
      wrapper.style.height = '4px';
      wrapper.style.width = '100%';
      wrapper.style.backgroundColor = 'rgba(255,255,255,0.1)';
      wrapper.style.borderRadius = '2px';
      wrapper.style.marginTop = '8px';
      wrapper.style.overflow = 'hidden';
      
      prog = document.createElement('div');
      prog.className = 'vx-upload-prog';
      prog.style.height = '100%';
      prog.style.backgroundColor = 'var(--vex-info-accent, #6366f1)'; // Default color
      prog.style.transition = 'width 0.2s linear';
      
      wrapper.appendChild(prog);
      
      // Append to body or main element?
      // Prompt says "barra de progresso de upload".
      // Let's put it in body.
      const body = alert.element.querySelector('.vx-body');
      if (body) body.appendChild(wrapper);
      else alert.element.appendChild(wrapper);
    }
    prog.style.width = `${percent}%`;
  }

  private generateId(): string {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return Math.random().toString(36).slice(2, 9);
  }

  private getIcon(type: string, custom?: string | null): string {
    if (custom) return custom;
    switch (type) {
      case 'success': return '✓';
      case 'error': return '✕';
      case 'warning': return '⚠';
      case 'info': return 'ℹ';
      case 'neutral': return '·';
      default: return '';
    }
  }
}
