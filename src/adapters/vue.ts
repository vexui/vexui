import { getCurrentInstance, onUnmounted } from 'vue'
import vex from '../index'

export const VexUI = {
  install(app: any) {
    app.config.globalProperties.$vex = vex
  }
}

export function useVex() {
  // In Vue composition API, we can track too
  const ids: string[] = [];
  
  const wrappedAlert = {
    ...vex.alert,
    success: (msg: string, opts?: any) => { const id = vex.alert.success(msg, opts); ids.push(id); return id; },
    error: (msg: string, opts?: any) => { const id = vex.alert.error(msg, opts); ids.push(id); return id; },
    warning: (msg: string, opts?: any) => { const id = vex.alert.warning(msg, opts); ids.push(id); return id; },
    info: (msg: string, opts?: any) => { const id = vex.alert.info(msg, opts); ids.push(id); return id; },
    neutral: (msg: string, opts?: any) => { const id = vex.alert.neutral(msg, opts); ids.push(id); return id; },
    loading: (msg: string, opts?: any) => { const id = vex.alert.loading(msg, opts); ids.push(id); return id; },
    upload: (msg: string, opts?: any) => { const id = vex.alert.upload(msg, opts); ids.push(id); return id; },
    inline: (selector: any, opts: any) => { const id = vex.alert.inline(selector, opts); ids.push(id); return id; },
    fixed: (opts: any) => { const id = vex.alert.fixed(opts); ids.push(id); return id; },
    attach: (selector: any, opts: any) => { const id = vex.alert.attach(selector, opts); ids.push(id); return id; },
    show: (opts: any) => { const id = vex.alert.show(opts); ids.push(id); return id; }
  };

  onUnmounted(() => {
    ids.forEach(id => vex.dismiss(id));
  })

  return {
    ...vex,
    alert: wrappedAlert
  }
}
