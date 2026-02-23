import { M as ModalEngine, d as drawer, f as flow, H as HistoryManager, c as configure, s as setTheme, a as dismiss, b as dismissAll, u as update, p as progress } from '../index-CpFq7Lxe.mjs';

declare const VexUI: {
    install(app: any): void;
};
declare function useVex(): {
    alert: {
        success: (msg: string, opts?: any) => string;
        error: (msg: string, opts?: any) => string;
        warning: (msg: string, opts?: any) => string;
        info: (msg: string, opts?: any) => string;
        neutral: (msg: string, opts?: any) => string;
        loading: (msg: string, opts?: any) => string;
        upload: (msg: string, opts?: any) => string;
        inline: (selector: any, opts: any) => string;
        fixed: (opts: any) => string;
        attach: (selector: any, opts: any) => string;
        show: (opts: any) => string;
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

export { VexUI, useVex };
