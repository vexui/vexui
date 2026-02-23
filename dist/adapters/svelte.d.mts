import * as svelte_store from 'svelte/store';
import { e as AlertEngine, M as ModalEngine, d as drawer, f as flow, H as HistoryManager, c as configure, s as setTheme, a as dismiss, b as dismissAll, u as update, p as progress } from '../index-CpFq7Lxe.mjs';

declare const vexStore: svelte_store.Writable<{
    alert: AlertEngine;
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
}>;

export { vexStore as default, vexStore };
