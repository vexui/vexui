import { trapFocus, saveFocus, restoreFocus } from './a11y';

export interface DrawerAction {
  label: string;
  variant?: 'primary' | 'danger' | 'default';
  onClick?: (close: () => void) => void;
}

export interface DrawerOptions {
  title?: string;
  position: 'right' | 'left' | 'top' | 'bottom';
  width?: number;     // for right/left
  height?: number;    // for top/bottom
  content: string | HTMLElement;
  persistent?: boolean; // false = fecha ao clicar fora
  footer?: DrawerAction[];
  onClose?: () => void;
  // Internal
  className?: string;
}

export function drawer(opts: DrawerOptions): { close: () => void } {
  if (typeof document === 'undefined') return { close: () => {} };

  saveFocus();

  const panel = document.createElement('div');
  panel.className = `vex-drawer vex-drawer-${opts.position}`;
  if (opts.className) panel.classList.add(opts.className);
  
  // Size
  if (opts.width && (opts.position === 'left' || opts.position === 'right')) {
    panel.style.width = `${opts.width}px`;
  }
  if (opts.height && (opts.position === 'top' || opts.position === 'bottom')) {
    panel.style.height = `${opts.height}px`;
  }
  
  // Structure
  const hdr = document.createElement('div');
  hdr.className = 'drawer-hdr';
  if (opts.title) {
    const title = document.createElement('div');
    title.className = 'drawer-title';
    title.textContent = opts.title;
    hdr.appendChild(title);
  }
  
  const closeBtn = document.createElement('button');
  closeBtn.className = 'drawer-close';
  closeBtn.innerHTML = '✕';
  closeBtn.onclick = () => close();
  hdr.appendChild(closeBtn);
  panel.appendChild(hdr);
  
  const body = document.createElement('div');
  body.className = 'drawer-body';
  
  let originalParent: ParentNode | null = null;
  let nextSibling: Node | null = null;
  let contentEl: HTMLElement | null = null;

  if (typeof opts.content === 'string') {
    // Check if it's a selector
    if (opts.content.startsWith('#') || opts.content.startsWith('.')) {
      const el = document.querySelector(opts.content) as HTMLElement;
      if (el) {
        contentEl = el;
        originalParent = el.parentNode;
        nextSibling = el.nextSibling;
        body.appendChild(el); 
        // Ensure it's visible if it was hidden
        el.style.display = 'block';
      } else {
        body.innerHTML = opts.content;
      }
    } else {
      body.innerHTML = opts.content;
    }
  } else {
    contentEl = opts.content;
    originalParent = opts.content.parentNode;
    nextSibling = opts.content.nextSibling;
    body.appendChild(opts.content);
    opts.content.style.display = 'block';
  }
  panel.appendChild(body);
  
  if (opts.footer && opts.footer.length > 0) {
    const ftr = document.createElement('div');
    ftr.className = 'drawer-ftr';
    opts.footer.forEach(action => {
      const btn = document.createElement('button');
      btn.className = `drawer-btn ${action.variant || 'default'}`;
      btn.textContent = action.label;
      btn.onclick = () => {
        if (action.onClick) action.onClick(() => close());
        else close();
      };
      ftr.appendChild(btn);
    });
    panel.appendChild(ftr);
  }
  
  document.body.appendChild(panel);
  
  // Animate in
  requestAnimationFrame(() => {
    panel.classList.add('open');
  });
  
  const close = () => {
    panel.classList.remove('open');
    panel.addEventListener('transitionend', () => {
      if (contentEl && originalParent) {
        // Restore content to original place
        contentEl.style.display = ''; // Reset display
        originalParent.insertBefore(contentEl, nextSibling);
      }
      
      if (panel.parentNode) panel.parentNode.removeChild(panel);
      restoreFocus();
      if (opts.onClose) opts.onClose();
    }, { once: true });
    
    document.removeEventListener('click', outsideClickHandler);
  };
  
  const outsideClickHandler = (e: MouseEvent) => {
    if (opts.persistent) return;
    // If click is not inside panel and panel is open
    if (panel.classList.contains('open') && !panel.contains(e.target as Node)) {
      close();
    }
  };
  
  setTimeout(() => {
    document.addEventListener('click', outsideClickHandler);
  }, 100);
  
  return { close };
}
