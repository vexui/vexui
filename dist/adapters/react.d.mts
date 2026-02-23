import * as react from 'react';
import { A as AlertOptions, M as ModalEngine, d as drawer, f as flow, H as HistoryManager, c as configure, s as setTheme, a as dismiss, b as dismissAll, u as update, p as progress } from '../index-CpFq7Lxe.mjs';

declare function useVex(): {
    alert: {
        success: (msg: string, opts?: Partial<AlertOptions>) => string;
        error: (msg: string, opts?: Partial<AlertOptions>) => string;
        warning: (msg: string, opts?: Partial<AlertOptions>) => string;
        info: (msg: string, opts?: Partial<AlertOptions>) => string;
        neutral: (msg: string, opts?: Partial<AlertOptions>) => string;
        loading: (msg: string, opts?: Partial<AlertOptions>) => string;
        upload: (msg: string, opts?: Partial<AlertOptions>) => string;
        inline: (selector: string | HTMLElement, opts: AlertOptions) => string;
        fixed: (opts: AlertOptions) => string;
        attach: (selector: string | HTMLElement, opts: AlertOptions) => string;
        show: (opts: AlertOptions) => string;
    };
    modal: ModalEngine;
    drawer: typeof drawer;
    flow: typeof flow;
    history: HistoryManager;
    configure: typeof configure;
    setTheme: typeof setTheme;
    dismiss: typeof dismiss;
    dismissAll: typeof dismissAll;
    update: typeof update;
    progress: typeof progress;
    prompt: {
        inline: (selector: string | HTMLElement, opts: any) => Promise<unknown>;
    };
};
declare const VexProvider: ({ children, config }: {
    children: React.ReactNode;
    config?: any;
}) => react.ReactNode;

export { VexProvider, useVex };
