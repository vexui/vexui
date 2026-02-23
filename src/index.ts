import { AlertEngine, AlertOptions } from './core/alert';
import { ModalEngine, ModalOptions, FormOptions } from './core/modal';
import { drawer, DrawerOptions } from './core/drawer';
import { flow, FlowStep } from './core/flow';
import { historyManager } from './core/history';
import { themeManager } from './core/theme';

// Instantiate singletons
export const alert = new AlertEngine();
export const modal = new ModalEngine();
export const history = historyManager;

// Export types
export type { AlertOptions, ModalOptions, FormOptions, DrawerOptions, FlowStep };

// Export standalone functions
export { drawer, flow };

export interface VexConfig {
  duration?: number;
  position?: 'top' | 'bottom';
  maxStack?: number;
  theme?: 'dark' | 'light' | 'auto';
  // ...
}

// Global configuration
export function configure(opts: VexConfig) {
  if (opts.theme) themeManager.setTheme(opts.theme);
  // Pass config to alert engine if needed
  // alert.configure(opts);
}

export function setTheme(theme: 'dark' | 'light' | 'auto') {
  themeManager.setTheme(theme);
}

export function dismiss(id: string) {
  alert.dismiss(id);
}

export function dismissAll(filter?: { type?: string, position?: string }) {
  alert.dismissAll(filter);
}

export function update(id: string, opts: Partial<AlertOptions>) {
  alert.update(id, opts);
}

export function progress(id: string, value: number | { loaded: number, total: number }) {
  alert.progress(id, value);
}

// Default export object
const vex = {
  alert,
  modal,
  drawer,
  flow,
  history,
  configure,
  setTheme,
  dismiss,
  dismissAll,
  update,
  progress,
  // Helper for inline prompts
  prompt: {
    inline: async (selector: string | HTMLElement, opts: any) => {
       // Implementation of inline prompt
       // "Substitui um elemento de texto por um input diretamente no DOM"
       // This is a "power feature".
       // I'll implement a basic version here or in a separate file if needed.
       // Given "Phase 2" includes "index.ts", I can add it here.
       
       const el = typeof selector === 'string' ? document.querySelector(selector) : selector;
       if (!el) return null;
       
       const originalText = el.textContent;
       const originalDisplay = (el as HTMLElement).style.display;
       
       const input = document.createElement('input');
       input.type = 'text';
       input.value = originalText || '';
       input.placeholder = opts.placeholder || '';
       input.className = 'vex-inline-prompt';
       // Style to match element?
       input.style.fontSize = getComputedStyle(el as Element).fontSize;
       input.style.fontFamily = getComputedStyle(el as Element).fontFamily;
       input.style.border = '1px solid var(--vex-primary, #6366f1)';
       input.style.borderRadius = '4px';
       input.style.padding = '2px 4px';
       input.style.background = 'var(--vex-bg, #000)';
       input.style.color = 'var(--vex-text, #fff)';
       
       (el as HTMLElement).style.display = 'none';
       el.parentNode?.insertBefore(input, el);
       input.focus();
       
       return new Promise((resolve) => {
         const finish = (val: string | null) => {
            if (val !== null && opts.validate) {
               const err = opts.validate(val);
               if (err) {
                 // Show error tooltip?
                 input.style.borderColor = 'red';
                 return; 
               }
            }
            
            input.remove();
            (el as HTMLElement).style.display = originalDisplay;
            if (val !== null) (el as HTMLElement).textContent = val;
            resolve(val);
         };
         
         input.onblur = () => finish(input.value); // Confirm on blur? Or cancel? Usually confirm.
         input.onkeydown = (e) => {
            if (e.key === 'Enter') finish(input.value);
            if (e.key === 'Escape') finish(null);
         };
       });
    }
  }
};

export default vex;
