import { ModalEngine, FormField } from './modal';

export interface FlowStep {
  title: string;
  type?: 'info' | 'success' | 'warning' | 'danger';
  description?: string;
  fields?: FormField[];
  condition?: (accumulatedData: Record<string, any>) => boolean;
  beforeNext?: (stepData: Record<string, any>) => Promise<Record<string, string> | null>;
}

export async function flow(steps: FlowStep[]): Promise<Record<string, any> | null> {
  const modalEngine = new ModalEngine();
  
  return new Promise((resolve) => {
    let currentStepIndex = 0;
    const data: Record<string, any> = {};
    let modalInstance: { close: () => void } | null = null;
    let modalEl: HTMLElement | null = null;

    // Find first valid step
    const findNextValidStep = (start: number): number => {
      let idx = start;
      while (idx < steps.length) {
        const step = steps[idx];
        if (!step.condition || step.condition!(data)) {
          return idx;
        }
        idx++;
      }
      return -1; // End
    };
    
    currentStepIndex = findNextValidStep(0);
    if (currentStepIndex === -1) {
      resolve(data);
      return;
    }

    const container = document.createElement('div');
    container.className = 'vex-flow-container';
    
    const renderStep = () => {
      container.innerHTML = '';
      const step = steps[currentStepIndex];
      
      // Update Modal Title if possible
      if (modalEl) {
        const titleEl = modalEl.querySelector('.modal-title');
        if (titleEl) titleEl.textContent = step.title;
        
        // Update Icon if type changes
        const iconEl = modalEl.querySelector('.modal-icon');
        if (iconEl && step.type) {
           iconEl.className = `modal-icon ${step.type}`;
           // We need to update icon content too. 
           // This implies we need getIcon logic here or duplication.
           // For simplicity, let's just update class and assume icon content is generic enough or update it manually.
           const icons: Record<string, string> = {
             'danger': '✕', 'warning': '!', 'success': '✓', 'info': 'i'
           };
           iconEl.innerHTML = icons[step.type] || 'i';
        }
      }

      // 1. Steps Bar
      const bar = document.createElement('div');
      bar.className = 'modal-steps';
      
      steps.forEach((s, i) => {
        // Only show if condition matches or if it's past/current?
        // Usually wizards show all steps or at least known ones.
        // If condition depends on future data, we might not know.
        // Let's just show all steps, maybe dim conditional ones?
        // Or just show 1, 2, 3...
        
        const dot = document.createElement('div');
        dot.className = 'step-dot';
        if (i < currentStepIndex) dot.classList.add('done');
        if (i === currentStepIndex) dot.classList.add('active');
        
        const circle = document.createElement('div');
        circle.className = 'step-circle';
        circle.textContent = (i + 1).toString();
        if (i < currentStepIndex) circle.textContent = '✓';
        
        const name = document.createElement('div');
        name.className = 'step-name';
        name.textContent = s.title; // Short title?
        
        dot.appendChild(circle);
        dot.appendChild(name);
        bar.appendChild(dot);
      });
      container.appendChild(bar);
      
      // 2. Content
      const content = document.createElement('div');
      content.className = 'flow-content';
      
      if (step.description) {
        const desc = document.createElement('div');
        desc.className = 'modal-desc';
        desc.textContent = step.description;
        desc.style.marginBottom = '16px';
        content.appendChild(desc);
      }
      
      const inputs: Record<string, HTMLElement> = {};
      
      if (step.fields) {
        step.fields.forEach(field => {
          const grp = document.createElement('div');
          grp.className = 'form-grp';
          
          const lbl = document.createElement('label');
          lbl.className = 'form-lbl';
          lbl.textContent = field.label;
          grp.appendChild(lbl);
          
          let input: HTMLElement;
          // Simplified field creation (duplicated from modal.ts, ideally shared)
          if (field.type === 'select') {
             input = document.createElement('select');
             input.className = 'form-sel';
             if (field.options) {
               field.options.forEach(opt => {
                 const op = document.createElement('option');
                 op.value = opt;
                 op.textContent = opt;
                 (input as HTMLSelectElement).appendChild(op);
               });
             }
             if (data[field.name]) (input as HTMLSelectElement).value = data[field.name];
          } else {
             input = document.createElement('input');
             input.className = 'form-inp';
             (input as HTMLInputElement).type = field.type;
             if (data[field.name]) (input as HTMLInputElement).value = data[field.name];
          }
          
          inputs[field.name] = input;
          grp.appendChild(input);
          
          const err = document.createElement('div');
          err.className = 'form-err';
          err.style.color = 'var(--vex-error-text, #f87171)';
          err.style.fontSize = '11px';
          err.style.display = 'none';
          grp.appendChild(err);
          
          content.appendChild(grp);
        });
      }
      container.appendChild(content);
      
      // 3. Footer (Custom)
      const ftr = document.createElement('div');
      ftr.className = 'flow-btns';
      ftr.style.marginTop = '24px';
      ftr.style.display = 'flex';
      ftr.style.justifyContent = 'flex-end';
      ftr.style.gap = '10px';
      
      if (currentStepIndex > 0) {
        const backBtn = document.createElement('button');
        backBtn.className = 'modal-btn cancel';
        backBtn.textContent = '← Voltar';
        backBtn.onclick = () => {
          // Find prev valid step
          let prev = currentStepIndex - 1;
          while (prev >= 0) {
             const prevStep = steps[prev];
             if (!prevStep.condition || prevStep.condition!(data)) break;
             prev--;
          }
          if (prev >= 0) {
            currentStepIndex = prev;
            renderStep();
          }
        };
        ftr.appendChild(backBtn);
      }
      
      const nextBtn = document.createElement('button');
      nextBtn.className = 'modal-btn primary';
      const isLast = findNextValidStep(currentStepIndex + 1) === -1;
      nextBtn.textContent = isLast ? 'Concluir' : 'Próximo →';
      
      nextBtn.onclick = async () => {
        // Collect data
        const stepData: Record<string, any> = {};
        let isValid = true;
        
        if (step.fields) {
           step.fields.forEach(field => {
             const val = (inputs[field.name] as HTMLInputElement).value;
             stepData[field.name] = val;
             data[field.name] = val; // Update global data
             
             if (field.required && !val) {
                isValid = false;
                // Show error...
             }
           });
        }
        
        if (!isValid) return; // Show errors
        
        if (step.beforeNext) {
           nextBtn.disabled = true;
           nextBtn.textContent = 'Aguarde...';
           const errors = await step.beforeNext!(stepData);
           nextBtn.disabled = false;
           nextBtn.textContent = isLast ? 'Concluir' : 'Próximo →';
           
           if (errors) {
              Object.keys(errors).forEach(key => {
                 const input = inputs[key];
                 if (input && input.nextElementSibling) {
                    const err = input.nextElementSibling as HTMLElement;
                    err.textContent = errors[key];
                    err.style.display = 'block';
                 }
              });
              return;
           }
        }
        
        const next = findNextValidStep(currentStepIndex + 1);
        if (next !== -1) {
           currentStepIndex = next;
           renderStep();
        } else {
           // Finish
           if (modalInstance) modalInstance.close();
           resolve(data);
        }
      };
      
      ftr.appendChild(nextBtn);
      container.appendChild(ftr);
    };

    // Initialize modal
    const step = steps[currentStepIndex];
    modalInstance = modalEngine.custom({
       title: step.title,
       type: step.type || 'info',
       content: container,
       footer: false,
       width: 600,
       onClose: () => {
         // If closed by user (X or backdrop), resolve null
         // But if closed by code (finish), we already resolved.
         // We can check if resolved? No easy way.
         // We can assume if we didn't resolve data, it's a cancel.
         // For now, simple resolve null.
         // (If logic finished, resolve was called, this secondary resolve(null) is ignored by Promise)
         resolve(null);
       }
    });
    
    // Get element
    setTimeout(() => {
       modalEl = document.querySelector('.vex-modal:last-child') as HTMLElement;
       renderStep();
    }, 0);
  });
}
