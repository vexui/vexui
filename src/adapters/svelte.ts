import { writable } from 'svelte/store';
import vex from '../index';

// Simple store wrapper if needed, or just export vex
// Svelte stores are for reactive state. Vex is imperative.
// We can expose a store for history or active alerts?
// Prompt says: "vex store".

// We can create a store that mirrors history or active alerts count?
// For now, just re-export vex as the default store value?
// Or just export vex functions.

// "store para Svelte" implies `import { vex } from 'vexui/svelte'` and `vex.alert(...)`.
// If it's a store, it should be subscribable? `$vex`.
// Maybe `$vex` contains the history?

export const vexStore = writable(vex);

export default vexStore;
