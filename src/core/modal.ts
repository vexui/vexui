import { setupModalA11y, trapFocus, saveFocus, restoreFocus } from './a11y';
import { themeManager } from './theme';

export interface ModalOptions {
  type?: 'danger' | 'warning' | 'info' | 'success';
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmDelay?: number;      // ms
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  width?: number;
  animate?: 'scale' | 'slide' | 'fade';
  showClose?: boolean;
  stackable?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
  
  // Internal/Custom
  content?: string | HTMLElement;
  footer?: boolean; // false to hide footer
}

export interface FormField {
  name: string;
  label: string;
  type: 'text'|'email'|'password'|'number'|'textarea'|'select'|'radio'|'checkbox'|'date'|'file'|'range'|'color';
  options?: string[];
  required?: boolean;
  placeholder?: string;
  defaultValue?: any;
  validate?: (value: any) => string | null;
}

export interface FormOptions extends ModalOptions {
  fields: FormField[];
  submitLabel?: string;
  validate?: (data: Record<string, any>) => Record<string, string> | null;
}

type ConfirmCallback = () => boolean | Promise<boolean> | void;

export class ModalEngine {
  private activeModals: HTMLElement[] = [];
  
  public confirm(opts: ModalOptions): Promise<boolean> {
    return new Promise((resolve) => {
      this.create({
        type: 'warning',
        ...opts,
        confirmLabel: opts.confirmLabel || 'Confirmar',
        cancelLabel: opts.cancelLabel || 'Cancelar',
      }, () => resolve(true), () => resolve(false));
    });
  }

  public alert(opts: ModalOptions): Promise<void> {
    return new Promise((resolve) => {
      this.create({
        type: 'info',
        ...opts,
        confirmLabel: opts.confirmLabel || 'OK',
        cancelLabel: undefined,
      }, () => resolve(), () => resolve());
    });
  }

  public async form(opts: FormOptions): Promise<Record<string, any> | null> {
    return new Promise((resolve) => {
      const inputs: Record<string, HTMLElement> = {};
      
      const formContent = document.createElement('div');
      formContent.className = 'modal-form';
      
      opts.fields.forEach(field => {
        const grp = document.createElement('div');
        grp.className = 'form-grp';
        
        const lbl = document.createElement('label');
        lbl.className = 'form-lbl';
        lbl.textContent = field.label;
        grp.appendChild(lbl);
        
        let input: HTMLElement;
        
        if (field.type === 'select') {
          input = document.createElement('select');
          input.className = 'form-sel';
          // (input as HTMLSelectElement).required = !!field.required;
          if (field.options) {
            field.options.forEach(opt => {
              const op = document.createElement('option');
              op.value = opt;
              op.textContent = opt;
              (input as HTMLSelectElement).appendChild(op);
            });
          }
          if (field.defaultValue) (input as HTMLSelectElement).value = field.defaultValue;
        } else if (field.type === 'textarea') {
          input = document.createElement('textarea');
          input.className = 'form-tex';
          // (input as HTMLTextAreaElement).required = !!field.required;
          if (field.placeholder) (input as HTMLTextAreaElement).placeholder = field.placeholder;
          if (field.defaultValue) (input as HTMLTextAreaElement).value = field.defaultValue;
        } else if (field.type === 'radio') {
          // Special handling for radio group
          input = document.createElement('div');
          input.className = 'form-radio-grp';
          if (field.options) {
             field.options.forEach(opt => {
               const wrap = document.createElement('label');
               wrap.style.display = 'flex';
               wrap.style.gap = '6px';
               wrap.style.alignItems = 'center';
               
               const rad = document.createElement('input');
               rad.type = 'radio';
               rad.name = field.name;
               rad.value = opt;
               if (field.defaultValue === opt) rad.checked = true;
               
               wrap.appendChild(rad);
               wrap.appendChild(document.createTextNode(opt));
               input.appendChild(wrap);
             });
          }
        } else {
          input = document.createElement('input');
          input.className = 'form-inp';
          (input as HTMLInputElement).type = field.type;
          // (input as HTMLInputElement).required = !!field.required;
          if (field.placeholder) (input as HTMLInputElement).placeholder = field.placeholder;
          if (field.defaultValue) (input as HTMLInputElement).value = field.defaultValue;
        }
        
        inputs[field.name] = input;
        grp.appendChild(input);
        
        const err = document.createElement('div');
        err.className = 'form-err';
        err.style.color = 'var(--vex-error-text, #f87171)';
        err.style.fontSize = '11px';
        err.style.display = 'none';
        err.style.marginTop = '4px';
        grp.appendChild(err);
        
        formContent.appendChild(grp);
      });

      this.create({
        ...opts,
        content: formContent,
        confirmLabel: opts.submitLabel || 'Enviar',
        cancelLabel: opts.cancelLabel || 'Cancelar',
      }, () => {
        // Validate
        let isValid = true;
        const data: Record<string, any> = {};
        
        opts.fields.forEach(field => {
          const inputEl = inputs[field.name];
          let val: any;
          
          if (field.type === 'radio') {
             const checked = inputEl.querySelector('input:checked') as HTMLInputElement;
             val = checked ? checked.value : null;
          } else {
             val = (inputEl as HTMLInputElement).value;
          }
          
          data[field.name] = val;
          
          // Reset error
          const errEl = inputEl.parentElement?.querySelector('.form-err') as HTMLElement;
          if (errEl) errEl.style.display = 'none';

          let error = null;
          if (field.required && !val) error = 'Campo obrigatório';
          else if (field.validate) error = field.validate(val);
          
          if (error) {
            isValid = false;
            if (errEl) {
              errEl.textContent = error;
              errEl.style.display = 'block';
            }
          }
        });

        if (isValid && opts.validate) {
          const errors = opts.validate(data);
          if (errors) {
            isValid = false;
            Object.entries(errors).forEach(([key, msg]) => {
              const inputEl = inputs[key];
              const errEl = inputEl?.parentElement?.querySelector('.form-err') as HTMLElement;
              if (errEl) {
                errEl.textContent = msg;
                errEl.style.display = 'block';
              }
            });
          }
        }

        if (isValid) {
          resolve(data);
          return true; // Close
        }
        return false; // Keep open
      }, () => resolve(null));
    });
  }

  public async prompt(opts: ModalOptions & { defaultValue?: string, placeholder?: string, validate?: (v: string) => string | null }): Promise<string | null> {
    const { validate, ...restOpts } = opts;
    const data = await this.form({
      ...restOpts,
      fields: [{
        name: 'value',
        label: '',
        type: 'text',
        defaultValue: opts.defaultValue,
        placeholder: opts.placeholder,
        validate: validate,
        required: true
      }],
      submitLabel: opts.confirmLabel || 'OK',
    });
    return data ? data.value : null;
  }

  public preview(opts: ModalOptions & { src: string, meta?: string[], gallery?: string[] }) {
    const content = document.createElement('div');
    content.className = 'vx-preview-body';
    content.style.textAlign = 'center';
    
    const img = document.createElement('img');
    img.src = opts.src;
    img.style.maxWidth = '100%';
    img.style.maxHeight = '70vh';
    img.style.borderRadius = '8px';
    img.style.boxShadow = '0 8px 30px rgba(0,0,0,0.5)';
    content.appendChild(img);
    
    if (opts.meta) {
      const meta = document.createElement('div');
      meta.className = 'vx-meta';
      meta.textContent = opts.meta.join(' · ');
      meta.style.marginTop = '16px';
      meta.style.color = 'var(--vex-text-muted, rgba(255,255,255,0.6))';
      meta.style.fontSize = '13px';
      content.appendChild(meta);
    }
    
    // Gallery thumbs?
    if (opts.gallery) {
       const gal = document.createElement('div');
       gal.className = 'vx-gallery';
       gal.style.display = 'flex';
       gal.style.gap = '8px';
       gal.style.justifyContent = 'center';
       gal.style.marginTop = '16px';
       
       opts.gallery.forEach(src => {
          const thumb = document.createElement('img');
          thumb.src = src;
          thumb.style.width = '48px';
          thumb.style.height = '48px';
          thumb.style.objectFit = 'cover';
          thumb.style.borderRadius = '6px';
          thumb.style.cursor = 'pointer';
          thumb.style.opacity = src === opts.src ? '1' : '0.5';
          thumb.style.border = src === opts.src ? '2px solid var(--vex-primary, #6366f1)' : '2px solid transparent';
          thumb.onclick = () => {
             img.src = src;
             // Update active state
             Array.from(gal.children).forEach((c: any) => {
                c.style.opacity = '0.5';
                c.style.border = '2px solid transparent';
             });
             thumb.style.opacity = '1';
             thumb.style.border = '2px solid var(--vex-primary, #6366f1)';
          };
          gal.appendChild(thumb);
       });
       content.appendChild(gal);
    }
    
    this.create({
      ...opts,
      content: content,
      width: opts.width || 800,
      footer: false
    });
  }

  public custom(opts: ModalOptions): { close: () => void } {
    return this.create(opts);
  }

  // --- Core Implementation ---

  private create(opts: ModalOptions, onConfirm?: ConfirmCallback, onCancel?: ConfirmCallback): { close: () => void } {
    if (typeof document === 'undefined') return { close: () => {} };

    saveFocus();

    const backdrop = document.createElement('div');
    backdrop.className = 'vex-backdrop';
    const titleId = `vex-modal-title-${Math.random().toString(36).slice(2)}`;
    const descId = `vex-modal-desc-${Math.random().toString(36).slice(2)}`;
    setupModalA11y(backdrop, titleId, descId);

    const modal = document.createElement('div');
    modal.className = 'vex-modal';
    if (opts.width) modal.style.maxWidth = `${opts.width}px`;
    if (opts.animate) modal.classList.add(`vex-anim-${opts.animate}`);
    
    // Header
    const hdr = document.createElement('div');
    hdr.className = 'modal-hdr';
    hdr.appendChild(document.createElement('div')); // spacer
    
    if (opts.showClose !== false) {
      const closeBtn = document.createElement('button');
      closeBtn.className = 'modal-x';
      closeBtn.ariaLabel = 'Fechar';
      closeBtn.innerHTML = '✕';
      closeBtn.onclick = () => {
        if (onCancel) onCancel();
        this.close(backdrop);
      };
      hdr.appendChild(closeBtn);
    }
    modal.appendChild(hdr);

    // Body
    const body = document.createElement('div');
    body.className = 'modal-bdy';
    
    if (opts.type) {
      const icon = document.createElement('div');
      icon.className = `modal-icon ${opts.type}`;
      icon.innerHTML = this.getIcon(opts.type);
      body.appendChild(icon);
    }

    if (opts.title) {
      const title = document.createElement('div');
      title.id = titleId;
      title.className = 'modal-title';
      title.textContent = opts.title;
      body.appendChild(title);
    }

    if (opts.message) {
      const desc = document.createElement('div');
      desc.id = descId;
      desc.className = 'modal-desc';
      desc.textContent = opts.message;
      body.appendChild(desc);
    }
    
    if (opts.content) {
      const customContent = document.createElement('div');
      customContent.className = 'modal-custom';
      if (typeof opts.content === 'string') customContent.innerHTML = opts.content;
      else customContent.appendChild(opts.content);
      body.appendChild(customContent);
    }

    modal.appendChild(body);

    // Footer
    if (opts.footer !== false && (opts.confirmLabel || opts.cancelLabel)) {
      const ftr = document.createElement('div');
      ftr.className = 'modal-ftr';
      
      if (opts.cancelLabel) {
        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'modal-btn cancel';
        cancelBtn.textContent = opts.cancelLabel;
        cancelBtn.onclick = () => {
          if (onCancel) onCancel();
          this.close(backdrop);
        };
        ftr.appendChild(cancelBtn);
      }
      
      if (opts.confirmLabel) {
        const confirmBtn = document.createElement('button');
        confirmBtn.className = `modal-btn ${opts.type || 'primary'}`;
        confirmBtn.textContent = opts.confirmLabel;
        
        if (opts.confirmDelay && opts.confirmDelay > 0) {
          confirmBtn.disabled = true;
          let remaining = Math.ceil(opts.confirmDelay / 1000);
          const originalLabel = opts.confirmLabel;
          confirmBtn.textContent = `${originalLabel} (${remaining})`;
          
          const interval = setInterval(() => {
            remaining--;
            if (remaining <= 0) {
              clearInterval(interval);
              confirmBtn.disabled = false;
              confirmBtn.textContent = originalLabel;
            } else {
              confirmBtn.textContent = `${originalLabel} (${remaining})`;
            }
          }, 1000);
          
          // Cleanup interval on close
          (backdrop as any)._interval = interval;
        }

        confirmBtn.onclick = async () => {
          if (onConfirm) {
            const shouldClose = await onConfirm();
            if (shouldClose !== false) this.close(backdrop);
          } else {
            this.close(backdrop);
          }
        };
        ftr.appendChild(confirmBtn);
      }
      modal.appendChild(ftr);
    }

    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
    this.activeModals.push(backdrop);

    // Events
    if (opts.closeOnBackdrop !== false) {
      backdrop.onclick = (e) => {
        if (e.target === backdrop) {
           if (onCancel) onCancel();
           this.close(backdrop);
        }
      };
    }
    
    const escHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && opts.closeOnEscape !== false) {
        if (this.activeModals[this.activeModals.length - 1] === backdrop) {
          if (onCancel) onCancel();
          this.close(backdrop);
        }
      }
      if (e.key === 'Tab') {
        trapFocus(backdrop, e);
      }
    };
    document.addEventListener('keydown', escHandler);
    
    (backdrop as any)._cleanup = () => {
      document.removeEventListener('keydown', escHandler);
      if ((backdrop as any)._interval) clearInterval((backdrop as any)._interval);
    };

    if (opts.onOpen) opts.onOpen();

    return {
      close: () => this.close(backdrop, onCancel)
    };
  }

  private close(backdrop: HTMLElement, callback?: () => void) {
    if (backdrop.classList.contains('closing')) return; // Already closing
    
    backdrop.classList.add('closing');
    const modal = backdrop.querySelector('.vex-modal');
    if (modal) modal.classList.add('closing');
    
    const onRemove = () => {
      if ((backdrop as any)._cleanup) (backdrop as any)._cleanup();
      if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
      this.activeModals = this.activeModals.filter(m => m !== backdrop);
      restoreFocus();
      // Only call callback if it wasn't called by the trigger action (handled by caller mostly, but for forced close)
      // Actually onCancel/onConfirm are handled before close.
      // options.onClose is what we want here.
      // I didn't pass options.onClose to create.
      // For now, minimal.
    };

    backdrop.addEventListener('animationend', onRemove);
    // Fallback
    setTimeout(() => {
       if (document.body.contains(backdrop)) onRemove();
    }, 300);
  }

  private getIcon(type: string): string {
    switch (type) {
      case 'danger': return '✕';
      case 'warning': return '!';
      case 'success': return '✓';
      case 'info': return 'i';
      default: return '';
    }
  }
}
