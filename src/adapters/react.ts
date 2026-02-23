import { useEffect, useRef } from 'react'
import vex from '../index'
import type { AlertOptions } from '../core/alert'

export function useVex() {
  const ids = useRef<string[]>([])
  
  // Wrap alert methods to track IDs
  const wrappedAlert = {
    ...vex.alert,
    success: (msg: string, opts?: Partial<AlertOptions>) => { const id = vex.alert.success(msg, opts); ids.current.push(id); return id; },
    error: (msg: string, opts?: Partial<AlertOptions>) => { const id = vex.alert.error(msg, opts); ids.current.push(id); return id; },
    warning: (msg: string, opts?: Partial<AlertOptions>) => { const id = vex.alert.warning(msg, opts); ids.current.push(id); return id; },
    info: (msg: string, opts?: Partial<AlertOptions>) => { const id = vex.alert.info(msg, opts); ids.current.push(id); return id; },
    neutral: (msg: string, opts?: Partial<AlertOptions>) => { const id = vex.alert.neutral(msg, opts); ids.current.push(id); return id; },
    loading: (msg: string, opts?: Partial<AlertOptions>) => { const id = vex.alert.loading(msg, opts); ids.current.push(id); return id; },
    upload: (msg: string, opts?: Partial<AlertOptions>) => { const id = vex.alert.upload(msg, opts); ids.current.push(id); return id; },
    inline: (selector: string | HTMLElement, opts: AlertOptions) => { const id = vex.alert.inline(selector, opts); ids.current.push(id); return id; },
    fixed: (opts: AlertOptions) => { const id = vex.alert.fixed(opts); ids.current.push(id); return id; },
    attach: (selector: string | HTMLElement, opts: AlertOptions) => { const id = vex.alert.attach(selector, opts); ids.current.push(id); return id; },
    show: (opts: AlertOptions) => { const id = vex.alert.show(opts); ids.current.push(id); return id; }
  };

  useEffect(() => {
    return () => {
      ids.current.forEach(id => vex.dismiss(id));
    }
  }, [])

  return {
    ...vex,
    alert: wrappedAlert
  }
}

export const VexProvider = ({ children, config }: { children: React.ReactNode, config?: any }) => {
  useEffect(() => {
    if (config) vex.configure(config);
  }, [config]);
  return children; // Logicless provider mostly for config
}
