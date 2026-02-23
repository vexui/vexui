interface HistoryEntry {
    id: string;
    type: string;
    title?: string;
    message: string;
    timestamp: Date;
    read: boolean;
}
declare class HistoryManager {
    private entries;
    private limit;
    private storageKey;
    constructor();
    add(entry: Omit<HistoryEntry, 'timestamp' | 'read'>): void;
    get(): HistoryEntry[];
    clear(): void;
    markAllRead(): void;
    markRead(id: string): void;
    open(anchorSelector: string): void;
    private save;
    private load;
}

interface ThemeTokens {
    [key: string]: string;
}

interface AlertAction {
    label: string;
    variant?: 'primary' | 'danger' | 'default';
    onClick?: (close: () => void) => void;
}
interface AlertOptions {
    type?: 'success' | 'error' | 'warning' | 'info' | 'neutral' | 'loading' | 'upload';
    title?: string;
    message: string;
    duration?: number;
    dismissible?: boolean;
    icon?: string | null;
    progress?: boolean;
    actions?: AlertAction[];
    priority?: 'critical' | 'high' | 'normal' | 'low';
    position?: 'top' | 'bottom';
    align?: 'center' | 'left' | 'right';
    animate?: 'slide' | 'fade' | 'scale' | 'bounce';
    maxStack?: number;
    theme?: Partial<ThemeTokens>;
    onClose?: () => void;
    renderer?: 'fixed' | 'inline' | 'attach';
    selector?: string | HTMLElement;
    placement?: 'top' | 'bottom' | 'left' | 'right' | 'auto';
    total?: number;
}
declare class AlertEngine {
    private queue;
    private activeAlerts;
    constructor();
    success(message: string, opts?: Partial<AlertOptions>): string;
    error(message: string, opts?: Partial<AlertOptions>): string;
    warning(message: string, opts?: Partial<AlertOptions>): string;
    info(message: string, opts?: Partial<AlertOptions>): string;
    neutral(message: string, opts?: Partial<AlertOptions>): string;
    loading(message: string, opts?: Partial<AlertOptions>): string;
    upload(message: string, opts?: Partial<AlertOptions>): string;
    inline(selector: string | HTMLElement, opts: AlertOptions): string;
    fixed(opts: AlertOptions): string;
    attach(selector: string | HTMLElement, opts: AlertOptions): string;
    show(opts: AlertOptions): string;
    private create;
    private processOptions;
    private render;
    private mount;
    private positionAttached;
    dismiss(id: string): void;
    dismissAll(filter?: {
        type?: string;
        position?: string;
    }): void;
    update(id: string, opts: Partial<AlertOptions>): void;
    progress(id: string, value: number | {
        loaded: number;
        total: number;
    }): void;
    private generateId;
    private getIcon;
}

interface ModalOptions {
    type?: 'danger' | 'warning' | 'info' | 'success';
    title?: string;
    message?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    confirmDelay?: number;
    closeOnBackdrop?: boolean;
    closeOnEscape?: boolean;
    width?: number;
    animate?: 'scale' | 'slide' | 'fade';
    showClose?: boolean;
    stackable?: boolean;
    onOpen?: () => void;
    onClose?: () => void;
    content?: string | HTMLElement;
    footer?: boolean;
}
interface FormField {
    name: string;
    label: string;
    type: 'text' | 'email' | 'password' | 'number' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'date' | 'file' | 'range' | 'color';
    options?: string[];
    required?: boolean;
    placeholder?: string;
    defaultValue?: any;
    validate?: (value: any) => string | null;
}
interface FormOptions extends ModalOptions {
    fields: FormField[];
    submitLabel?: string;
    validate?: (data: Record<string, any>) => Record<string, string> | null;
}
declare class ModalEngine {
    private activeModals;
    confirm(opts: ModalOptions): Promise<boolean>;
    alert(opts: ModalOptions): Promise<void>;
    form(opts: FormOptions): Promise<Record<string, any> | null>;
    prompt(opts: ModalOptions & {
        defaultValue?: string;
        placeholder?: string;
        validate?: (v: string) => string | null;
    }): Promise<string | null>;
    preview(opts: ModalOptions & {
        src: string;
        meta?: string[];
        gallery?: string[];
    }): void;
    custom(opts: ModalOptions): {
        close: () => void;
    };
    private create;
    private close;
    private getIcon;
}

interface DrawerAction {
    label: string;
    variant?: 'primary' | 'danger' | 'default';
    onClick?: (close: () => void) => void;
}
interface DrawerOptions {
    title?: string;
    position: 'right' | 'left' | 'top' | 'bottom';
    width?: number;
    height?: number;
    content: string | HTMLElement;
    persistent?: boolean;
    footer?: DrawerAction[];
    onClose?: () => void;
    className?: string;
}
declare function drawer(opts: DrawerOptions): {
    close: () => void;
};

interface FlowStep {
    title: string;
    type?: 'info' | 'success' | 'warning' | 'danger';
    description?: string;
    fields?: FormField[];
    condition?: (accumulatedData: Record<string, any>) => boolean;
    beforeNext?: (stepData: Record<string, any>) => Promise<Record<string, string> | null>;
}
declare function flow(steps: FlowStep[]): Promise<Record<string, any> | null>;

declare const alert: AlertEngine;
declare const modal: ModalEngine;
declare const history: HistoryManager;

interface VexConfig {
    duration?: number;
    position?: 'top' | 'bottom';
    maxStack?: number;
    theme?: 'dark' | 'light' | 'auto';
}
declare function configure(opts: VexConfig): void;
declare function setTheme(theme: 'dark' | 'light' | 'auto'): void;
declare function dismiss(id: string): void;
declare function dismissAll(filter?: {
    type?: string;
    position?: string;
}): void;
declare function update(id: string, opts: Partial<AlertOptions>): void;
declare function progress(id: string, value: number | {
    loaded: number;
    total: number;
}): void;
declare const vex: {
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
};

export { type AlertOptions as A, type DrawerOptions as D, type FlowStep as F, HistoryManager as H, ModalEngine as M, type VexConfig as V, dismiss as a, dismissAll as b, configure as c, drawer as d, AlertEngine as e, flow as f, type FormOptions as g, type ModalOptions as h, alert as i, history as j, modal as m, progress as p, setTheme as s, update as u, vex as v };
