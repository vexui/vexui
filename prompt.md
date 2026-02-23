# MEGA PROMPT — VexUI: Criação Completa da Biblioteca

---

## CONTEXTO GERAL

Você é um engenheiro frontend sênior especialista em criação de bibliotecas JavaScript para publicação no npm. Sua tarefa é construir do zero a biblioteca **VexUI** — um sistema completo de feedback visual para a web.

VexUI não é uma biblioteca de toasts. É um sistema de **banners/alerts inline e fixos na página** (inspirados nos Alerts do Bootstrap, mas muito mais poderosos) combinado com um sistema completo de **modais Promise-based**, **drawers**, **step flows** e **inline prompts**. Tudo em uma única biblioteca, zero dependências, framework-agnostic.

---

## IDENTIDADE VISUAL DA BIBLIOTECA

A identidade visual já foi definida na landing page. Siga rigorosamente:

- **Estética:** Glassmorphism escuro como padrão — `backdrop-filter: blur(20px)`, fundos semitransparentes, bordas sutis com opacidade, shimmer interno via `::before` com gradiente
- **Fontes:** `DM Sans` para UI, `JetBrains Mono` para código — importar via Google Fonts apenas na doc, não no core
- **Paleta de cores (tokens CSS):**
  ```
  success: bg rgba(5,25,14,0.88) · border rgba(34,197,94,0.28) · accent #22c55e
  error:   bg rgba(25,5,5,0.88)  · border rgba(239,68,68,0.28)  · accent #ef4444
  warning: bg rgba(25,18,4,0.88) · border rgba(245,158,11,0.28) · accent #f59e0b
  info:    bg rgba(5,6,25,0.88)  · border rgba(99,102,241,0.28) · accent #6366f1
  neutral: bg rgba(12,15,22,0.88)· border rgba(148,163,184,0.2) · accent #94a3b8
  loading: bg rgba(5,18,25,0.88) · border rgba(34,211,238,0.25) · accent #22d3ee
  ```
- **Border radius:** `14px` nos alerts, `22px` nos modais
- **Animações:** entrada com `cubic-bezier(0.34, 1.45, 0.64, 1)` para efeito elástico suave
- **Progress bar:** `2.5px` de altura, gradiente da cor do tipo, animação CSS `linear`
- **Ícones automáticos:** success=`✓`, error=`✕`, warning=`⚠`, info=`ℹ`, neutral=`·`

---

## ESTRUTURA COMPLETA DE ARQUIVOS A CRIAR

```
vexui/
│
├── package.json
├── tsup.config.ts
├── tsconfig.json
├── .npmignore
├── README.md
├── CHANGELOG.md
│
├── src/
│   ├── index.ts                  ← Entry point principal, exporta `vex`
│   │
│   ├── core/
│   │   ├── alert.ts              ← Engine completa de alerts
│   │   ├── modal.ts              ← Engine de modais Promise-based
│   │   ├── drawer.ts             ← Drawer / painel lateral
│   │   ├── flow.ts               ← Step Flow (wizard multi-etapa)
│   │   ├── queue.ts              ← Fila de prioridade de alerts
│   │   ├── history.ts            ← Histórico de notificações
│   │   ├── theme.ts              ← Gerenciador de temas e tokens
│   │   └── a11y.ts               ← Utilitários ARIA e acessibilidade
│   │
│   ├── themes/
│   │   ├── tokens.css            ← CSS custom properties base
│   │   ├── glass.css             ← Glassmorphism (padrão)
│   │   ├── flat.css              ← Flat design
│   │   ├── outline.css           ← Apenas bordas
│   │   ├── minimal.css           ← Ultra-discreto
│   │   ├── neon.css              ← Neon / cyberpunk
│   │   └── pastel.css            ← Soft / tons pastel
│   │
│   └── adapters/
│       ├── react.ts              ← useVex() hook para React 18+
│       ├── vue.ts                ← Plugin + useVex() para Vue 3
│       └── svelte.ts             ← Store para Svelte
│
├── types/
│   └── index.d.ts                ← TypeScript declarations completas
│
├── dist/                         ← Gerado pelo build (não criar manualmente)
│
├── tests/
│   ├── unit/
│   │   ├── alert.test.ts
│   │   ├── modal.test.ts
│   │   └── queue.test.ts
│   └── e2e/
│       └── basic.spec.ts
│
└── docs/                         ← Site de documentação completo
    ├── index.html                ← Página principal (= landing page)
    ├── guide/
    │   ├── getting-started.html  ← Guia de início rápido
    │   ├── alerts.html           ← Documentação completa de alerts
    │   ├── modals.html           ← Documentação completa de modais
    │   ├── step-flow.html        ← Documentação do Step Flow
    │   ├── drawer.html           ← Documentação do Drawer
    │   ├── theming.html          ← Documentação de temas
    │   └── accessibility.html    ← Documentação de acessibilidade
    ├── api/
    │   └── reference.html        ← Referência completa da API
    └── examples/
        └── index.html            ← Exemplos interativos
```

---

## ESPECIFICAÇÕES TÉCNICAS DO CORE

### `package.json`
```json
{
  "name": "vexui",
  "version": "1.0.0",
  "description": "Sistema completo de feedback visual — Alerts, Modals, Drawers, Step Flows. Zero deps.",
  "main": "dist/vexui.cjs.js",
  "module": "dist/vexui.esm.js",
  "types": "types/index.d.ts",
  "exports": {
    ".": { "import": "./dist/vexui.esm.js", "require": "./dist/vexui.cjs.js" },
    "./react":  { "import": "./dist/adapters/react.js" },
    "./vue":    { "import": "./dist/adapters/vue.js" },
    "./svelte": { "import": "./dist/adapters/svelte.js" },
    "./themes/*": "./dist/themes/*"
  },
  "files": ["dist", "types", "README.md"],
  "keywords": ["alert", "modal", "notification", "feedback", "ui", "glassmorphism"],
  "license": "MIT",
  "devDependencies": {
    "tsup": "^8.0.0",
    "typescript": "^5.0.0",
    "vitest": "^1.0.0"
  }
}
```

### `tsup.config.ts`
- Gerar 3 outputs: ESM, CJS, UMD
- Minificar produção
- Incluir sourcemaps
- CSS separado via `injectStyle: false`
- Targets: ES2020, suporte a browsers modernos

---

## IMPLEMENTAÇÃO DETALHADA — CORE

### `src/core/alert.ts`

Implemente a classe/módulo `AlertEngine` com as seguintes funcionalidades:

**Métodos públicos:**
- `success(message, opts?)` → string (id)
- `error(message, opts?)` → string (id)
- `warning(message, opts?)` → string (id)
- `info(message, opts?)` → string (id)
- `neutral(message, opts?)` → string (id)
- `loading(message, opts?)` → string (id) — com spinner CSS animado
- `upload(message, opts?)` → string (id) — com barra de progresso de upload
- `inline(selector, opts)` → string (id) — renderiza dentro de elemento DOM
- `fixed(opts)` → string (id) — fixo na viewport
- `attach(selector, opts)` → string (id) — ancorado a elemento

**Interface AlertOptions:**
```typescript
interface AlertOptions {
  type?: 'success' | 'error' | 'warning' | 'info' | 'neutral' | 'loading'
  title?: string
  message: string
  duration?: number          // ms, 0 = permanente
  dismissible?: boolean
  icon?: string | null
  progress?: boolean         // barra de tempo
  actions?: AlertAction[]
  priority?: 'critical' | 'high' | 'normal' | 'low'
  position?: 'top' | 'bottom'
  align?: 'center' | 'left' | 'right'
  animate?: 'slide' | 'fade' | 'scale' | 'bounce'
  maxStack?: number
  theme?: Partial<ThemeTokens>
  onClose?: () => void
}

interface AlertAction {
  label: string
  variant?: 'primary' | 'danger' | 'default'
  onClick?: (close: () => void) => void
}
```

**Comportamento obrigatório:**
- Criar container `#vex-fixed-top` e `#vex-fixed-bottom` automaticamente no `document.body` se não existirem
- Cada alert gerado tem um `id` único (UUID ou incremento)
- Alerts inline removem o anterior do mesmo container antes de inserir (ou empilham, configurável)
- A barra de progresso usa `animation-duration` CSS dinâmico
- Loading alert injeta um `<div class="vx-spinner">` com animação CSS pura
- Método `update(id, opts)` deve localizar o alert pelo `data-id` e atualizar tipo, mensagem e título sem remover/reinserir (apenas troca classes e texto)
- Ao trocar de `loading` para outro tipo, substituir o spinner pelo ícone do novo tipo

**Estrutura HTML do alert:**
```html
<div class="vex-alert vex-{type}" role="alert" data-id="{id}" aria-live="polite">
  <div class="vx-icon">{icon ou spinner}</div>
  <div class="vx-body">
    <div class="vx-title">{title}</div>       <!-- se houver -->
    <div class="vx-msg">{message}</div>
    <div class="vx-actions">                   <!-- se houver actions -->
      <button class="vx-act-btn {variant}">{label}</button>
    </div>
  </div>
  <button class="vx-close" aria-label="Fechar">✕</button>  <!-- se dismissible -->
  <div class="vx-progress"></div>              <!-- se progress e duration > 0 -->
</div>
```

**Animações CSS obrigatórias:**
```css
@keyframes vex-in {
  from { opacity: 0; transform: translateY(-12px) scale(0.96); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes vex-out {
  from { opacity: 1; max-height: 200px; padding: 15px 16px; }
  to   { opacity: 0; max-height: 0; padding: 0; transform: scale(0.95); }
}
@keyframes vex-prog { from { width: 100%; } to { width: 0%; } }
@keyframes vex-spin { to { transform: rotate(360deg); } }
```

---

### `src/core/modal.ts`

Implemente a classe `ModalEngine` com Promise-based API:

**Métodos:**
- `confirm(opts)` → `Promise<boolean>`
- `alert(opts)` → `Promise<void>`
- `form(opts)` → `Promise<Record<string, any> | null>`
- `prompt(opts)` → `Promise<string | null>`
- `preview(opts)` → `void` (abre preview de mídia)
- `custom(opts)` → `{ close: () => void }`

**Interface ModalOptions:**
```typescript
interface ModalOptions {
  type?: 'danger' | 'warning' | 'info' | 'success'
  title: string
  message?: string
  confirmLabel?: string
  cancelLabel?: string
  confirmDelay?: number      // ms que o botão fica desabilitado
  closeOnBackdrop?: boolean
  closeOnEscape?: boolean
  width?: number
  animate?: 'scale' | 'slide' | 'fade'
  showClose?: boolean
  stackable?: boolean
  onOpen?: () => void
  onClose?: () => void
}

interface FormField {
  name: string
  label: string
  type: 'text'|'email'|'password'|'number'|'textarea'|'select'|'radio'|'checkbox'|'date'|'file'|'range'|'color'
  options?: string[]          // para select, radio, checkbox
  required?: boolean
  placeholder?: string
  defaultValue?: any
  validate?: (value: any) => string | null
}

interface FormOptions extends ModalOptions {
  fields: FormField[]
  submitLabel?: string
  validate?: (data: Record<string, any>) => Record<string, string> | null
}
```

**Comportamento obrigatório do `confirm` com `confirmDelay`:**
- Botão de confirmar começa desabilitado com contador regressivo: `"Excluir (3)"`, `"Excluir (2)"`, `"Excluir (1)"`, `"Excluir"`
- Usar `setInterval` para atualizar o label a cada segundo

**Comportamento do `form`:**
- Renderizar cada field dinamicamente baseado no `type`
- Ao submeter, rodar `validate` de cada field individualmente
- Exibir mensagens de erro abaixo de cada campo com cor vermelha
- Retornar `null` se o usuário cancelar

**Estrutura HTML do modal:**
```html
<div class="vex-backdrop" role="dialog" aria-modal="true" aria-labelledby="vex-modal-title">
  <div class="vex-modal">
    <!-- borda superior brilhante via ::before -->
    <div class="modal-hdr">
      <div></div>
      <button class="modal-x" aria-label="Fechar">✕</button>
    </div>
    <div class="modal-bdy">
      <div class="modal-icon {type}">{emoji}</div>
      <div class="modal-title" id="vex-modal-title">{title}</div>
      <div class="modal-desc">{message}</div>
    </div>
    <!-- para form: <div class="modal-form"> com campos dinâmicos -->
    <div class="modal-ftr">
      <button class="modal-btn cancel">{cancelLabel}</button>
      <button class="modal-btn {type}">{confirmLabel}</button>
    </div>
  </div>
</div>
```

**Focus trap obrigatório:**
```typescript
// Ao abrir modal, salvar elemento ativo e focar primeiro focável do modal
// Ao fechar, restaurar foco ao elemento anterior
// Tab/Shift+Tab devem ciclar apenas dentro do modal
```

---

### `src/core/flow.ts`

Implemente o Step Flow (wizard):

```typescript
interface FlowStep {
  title: string
  type?: 'info' | 'success' | 'warning' | 'danger'
  description?: string
  fields?: FormField[]
  condition?: (accumulatedData: Record<string, any>) => boolean
  beforeNext?: (stepData: Record<string, any>) => Promise<Record<string, string> | null>
}

async function flow(steps: FlowStep[]): Promise<Record<string, any> | null>
```

**Comportamento:**
- Renderizar como modal com barra de progresso de etapas no topo
- A barra mostra: etapas concluídas (verde + ✓), etapa atual (azul + destaque), etapas futuras (cinza)
- `condition(data)` é avaliada ao navegar: se retorna `false`, a etapa é pulada automaticamente
- `beforeNext(data)` é chamado antes de avançar — se retornar erros, exibir nos campos e bloquear avanço
- Dados são acumulados entre etapas em um objeto único
- Botões: "Cancelar" (fecha, retorna null), "← Voltar" (volta etapa), "Próximo →" / "Concluir" (última etapa)
- Primeira e última etapa sem campos (apenas título + descrição) são etapas de apresentação/conclusão

---

### `src/core/drawer.ts`

```typescript
interface DrawerOptions {
  title?: string
  position: 'right' | 'left' | 'top' | 'bottom'
  width?: number     // para right/left
  height?: number    // para top/bottom
  content: string | HTMLElement   // seletor CSS ou elemento DOM
  persistent?: boolean            // false = fecha ao clicar fora
  footer?: DrawerAction[]
  onClose?: () => void
}

function drawer(opts: DrawerOptions): { close: () => void }
```

**Comportamento:**
- O backdrop NÃO cobre a página inteira — usa um overlay lateral transparente
- O painel desliza da borda com `transform: translateX(100%)` → `translateX(0)`
- Se `persistent: false`, clicar fora fecha
- Não bloqueia interação com o conteúdo principal

---

### `src/core/queue.ts`

```typescript
// Fila de prioridade para alerts
// Prioridades: critical > high > normal > low
// Se alerts ativos >= maxStack:
//   critical: remove o mais antigo de menor prioridade imediatamente
//   high: enfileira na frente
//   normal/low: enfileira no fim
// Quando um alert fecha, verifica se há itens na fila e exibe o próximo
```

---

### `src/core/history.ts`

```typescript
interface HistoryEntry {
  id: string
  type: string
  title?: string
  message: string
  timestamp: Date
  read: boolean
}

// Armazenar últimas 100 entradas em memória
// Persistir em localStorage como 'vex_history' (opcional, configurável)
// Métodos: get(), clear(), markAllRead(), markRead(id), open(anchorSelector)
// open() renderiza um dropdown ancorado ao elemento com lista das entradas
```

---

### `src/core/theme.ts`

```typescript
// Gerenciar CSS custom properties no :root
// setTheme('dark' | 'light' | 'auto')
// configure(opts) — define padrões globais
// Detectar prefers-color-scheme e prefers-reduced-motion
// Se reduced-motion: substituir animações por transições simples de opacity
```

---

## CSS — `src/themes/tokens.css`

Defina TODOS os tokens como CSS custom properties:

```css
:root {
  /* Layout */
  --vex-radius-alert: 14px;
  --vex-radius-modal: 22px;
  --vex-blur: 20px;
  --vex-shadow: 0 4px 20px rgba(0,0,0,0.3);
  --vex-shadow-modal: 0 32px 100px rgba(0,0,0,0.75);
  --vex-border-width: 1px;
  --vex-progress-h: 2.5px;
  --vex-z-alert: 9000;
  --vex-z-modal: 9500;
  --vex-z-drawer: 9200;

  /* Tipografia */
  --vex-font: inherit;
  --vex-font-mono: 'JetBrains Mono', monospace;
  --vex-font-size: 13.5px;
  --vex-font-size-title: 13.5px;
  --vex-font-size-msg: 12.5px;

  /* Animações */
  --vex-duration-in: 380ms;
  --vex-duration-out: 280ms;
  --vex-ease-in: cubic-bezier(0.34, 1.45, 0.64, 1);
  --vex-ease-out: ease;

  /* Success */
  --vex-success-bg:      rgba(5, 25, 14, 0.88);
  --vex-success-border:  rgba(34, 197, 94, 0.28);
  --vex-success-text:    #dcfce7;
  --vex-success-accent:  #22c55e;
  --vex-success-icon-bg: rgba(34, 197, 94, 0.15);

  /* Error */
  --vex-error-bg:      rgba(25, 5, 5, 0.88);
  --vex-error-border:  rgba(239, 68, 68, 0.28);
  --vex-error-text:    #fee2e2;
  --vex-error-accent:  #ef4444;
  --vex-error-icon-bg: rgba(239, 68, 68, 0.15);

  /* Warning */
  --vex-warning-bg:      rgba(25, 18, 4, 0.88);
  --vex-warning-border:  rgba(245, 158, 11, 0.28);
  --vex-warning-text:    #fef3c7;
  --vex-warning-accent:  #f59e0b;
  --vex-warning-icon-bg: rgba(245, 158, 11, 0.15);

  /* Info */
  --vex-info-bg:      rgba(5, 6, 25, 0.88);
  --vex-info-border:  rgba(99, 102, 241, 0.28);
  --vex-info-text:    #e0e7ff;
  --vex-info-accent:  #6366f1;
  --vex-info-icon-bg: rgba(99, 102, 241, 0.15);

  /* Neutral */
  --vex-neutral-bg:      rgba(12, 15, 22, 0.88);
  --vex-neutral-border:  rgba(148, 163, 184, 0.20);
  --vex-neutral-text:    #e2e8f0;
  --vex-neutral-accent:  #94a3b8;
  --vex-neutral-icon-bg: rgba(148, 163, 184, 0.10);

  /* Loading */
  --vex-loading-bg:      rgba(5, 18, 25, 0.88);
  --vex-loading-border:  rgba(34, 211, 238, 0.25);
  --vex-loading-text:    #cffafe;
  --vex-loading-accent:  #22d3ee;
  --vex-loading-icon-bg: rgba(34, 211, 238, 0.12);

  /* Modal */
  --vex-modal-bg:      rgba(10, 14, 26, 0.95);
  --vex-modal-border:  rgba(255, 255, 255, 0.10);
  --vex-backdrop-bg:   rgba(4, 6, 14, 0.80);
  --vex-backdrop-blur: 12px;

  /* Drawer */
  --vex-drawer-bg:     rgba(10, 14, 26, 0.97);
  --vex-drawer-border: rgba(255, 255, 255, 0.08);
  --vex-drawer-width:  420px;
}

/* Dark mode automático */
@media (prefers-color-scheme: light) {
  /* Definir variantes light aqui */
}

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  .vex-alert, .vex-modal, .vex-drawer { animation: none !important; transition: opacity 0.2s !important; }
  .vx-progress { animation: none !important; }
}
```

---

## ADAPTERS

### `src/adapters/react.ts`
```typescript
// Hook useVex() que retorna o objeto vex
// Garantir que alerts e modais funcionem dentro do ciclo de vida do React
// Limpar alerts/modais ao desmontar o componente (useEffect cleanup)
// Exportar também VexProvider para configuração global opcional

import { useEffect, useRef } from 'react'
import vex from '../index'

export function useVex() {
  const ids = useRef<string[]>([])
  // registrar IDs criados para cleanup no unmount
  useEffect(() => () => ids.current.forEach(id => vex.dismiss(id)), [])
  return vex
}
```

### `src/adapters/vue.ts`
```typescript
// Plugin Vue 3 que instala $vex no app
// Composable useVex() que usa getCurrentInstance
// Cleanup automático no onUnmounted

import { getCurrentInstance, onUnmounted } from 'vue'
import vex from '../index'

export const VexUI = {
  install(app: any) {
    app.config.globalProperties.$vex = vex
  }
}

export function useVex() {
  onUnmounted(() => vex.dismissAll())
  return vex
}
```

---

## SITE DE DOCUMENTAÇÃO

### Estrutura visual das páginas de doc

Cada página HTML da pasta `docs/` deve seguir este layout:

```
┌──────────────────────────────────────────────────────┐
│ NAV SUPERIOR (fixo) — logo + links + botão npm       │
├──────────────┬───────────────────────────────────────┤
│ SIDEBAR      │ CONTEÚDO PRINCIPAL                    │
│ (fixo, 260px)│                                       │
│              │ ┌─ Título da seção ──────────────────┐│
│ • Getting    │ │                                    ││
│   Started    │ │ Explicação + exemplos de código    ││
│ • Alerts     │ │                                    ││
│ • Modals     │ │ ┌─ Code block ──────────────────┐  ││
│ • Step Flow  │ │ │ import vex from 'vexui'       │  ││
│ • Drawer     │ │ │ vex.alert.success(...)        │  ││
│ • Theming    │ │ └───────────────────────────────┘  ││
│ • A11y       │ │                                    ││
│ • API Ref    │ │ Demo interativo ao vivo            ││
│              │ └────────────────────────────────────┘│
│              │                                       │
│              │ On this page (âncoras laterais dir.)  │
└──────────────┴───────────────────────────────────────┘
```

**Design das páginas de doc:**
- Background: `#060810` (igual à landing)
- Sidebar: `rgba(255,255,255,0.02)` com border-right sutil
- Link ativo na sidebar: cor indigo com barra lateral esquerda `2px solid #6366f1`
- Code blocks: fundo `#0d1119`, barra superior com dots, syntax highlighting manual via `<span>` coloridos
- Cada seção tem um "try it" — demo ao vivo embutido na própria página de doc
- Navegação "anterior / próximo" no rodapé de cada página

**Paleta de syntax highlighting:**
```css
.kw  { color: #c792ea; }   /* keywords: import, const, await */
.fn  { color: #82aaff; }   /* functions */
.str { color: #c3e88d; }   /* strings */
.cm  { color: rgba(221,227,240,0.28); }  /* comments */
.num { color: #f78c6c; }   /* numbers */
.key { color: #89ddff; }   /* object keys */
.op  { color: #22d3ee; }   /* operators */
```

---

### `docs/guide/getting-started.html`

Conteúdo obrigatório:
1. **Instalação** — npm, yarn, pnpm e CDN
2. **Setup básico** — 2 imports e primeira chamada
3. **Seu primeiro alert** — código + demo ao vivo
4. **Seu primeiro modal** — confirm com async/await
5. **Configuração global** — `vex.configure({})`
6. **Próximos passos** — links para cada seção

---

### `docs/guide/alerts.html`

Conteúdo obrigatório com demos ao vivo para cada:
1. Tipos de alert (success, error, warning, info, neutral, loading)
2. Posicionamento (inline, fixed top, fixed bottom, attach)
3. Duração e progress bar
4. Botões de ação (actions[])
5. Loading atualizável (update())
6. Upload com progresso (upload() + progress())
7. Fila de prioridade (priority)
8. Tabela completa de opções

---

### `docs/guide/modals.html`

Conteúdo obrigatório com demos ao vivo para cada:
1. confirm() — com e sem confirmDelay
2. alert() — tipos de aviso
3. form() — com todos os tipos de campo
4. prompt() — com validação
5. preview() — imagem + galeria
6. custom() — HTML livre
7. Modais empilhados (stackable)
8. Tabela completa de opções

---

### `docs/guide/step-flow.html`

Conteúdo obrigatório:
1. O que é o Step Flow e quando usar
2. Exemplo básico (3 etapas)
3. Validação por etapa (beforeNext)
4. Etapas condicionais (condition)
5. Dados acumulados entre etapas
6. Etapa de conclusão
7. Demo interativo completo ao vivo

---

### `docs/guide/theming.html`

Conteúdo obrigatório:
1. Como funciona o sistema de tokens
2. Lista completa de CSS custom properties
3. Importar um tema pronto (glass, flat, neon, minimal, pastel, outline)
4. Criar tema customizado do zero
5. Tema por instância (opts.theme)
6. Dark/Light mode (`setTheme()` + `prefers-color-scheme`)
7. Preview visual dos 6 temas lado a lado com demos ao vivo

---

### `docs/api/reference.html`

Tabelas completas de referência para:
- `vex.alert.*` — todos os métodos, parâmetros e tipos de retorno
- `vex.modal.*` — todos os métodos, interfaces completas
- `vex.flow()` — interface FlowStep completa
- `vex.drawer()` — interface DrawerOptions completa
- `vex.prompt.inline()` — interface
- `vex.update(id, opts)` — como funciona
- `vex.progress(id, opts)` — como funciona
- `vex.dismiss(id)` e `vex.dismissAll(filter?)`
- `vex.setTheme()` e `vex.configure()`
- `vex.history.*` — todos os métodos
- Todos os TypeScript interfaces e types

---

## REGRAS DE QUALIDADE OBRIGATÓRIAS

### Código
- [ ] TypeScript estrito — sem `any` implícito, sem `as unknown`
- [ ] Todos os métodos públicos tipados com interfaces explícitas
- [ ] JSDoc em todos os métodos públicos
- [ ] Sem dependências externas no core (nem mesmo `lodash`, `uuid`, etc.)
- [ ] IDs únicos gerados com `Math.random().toString(36).slice(2)` ou `crypto.randomUUID()`
- [ ] Cleanup automático: ao remover um alert/modal, remover também event listeners
- [ ] Verificar `document` existe antes de qualquer operação DOM (SSR safe)

### Acessibilidade (obrigatório)
- [ ] Todos os alerts com `role="alert"` e `aria-live`
- [ ] Todos os modais com `role="dialog"` e `aria-modal="true"`
- [ ] `aria-labelledby` apontando para o título
- [ ] `aria-describedby` apontando para a mensagem
- [ ] Focus trap completo em modais e drawers
- [ ] Foco restaurado ao elemento anterior ao fechar
- [ ] Botão fechar com `aria-label="Fechar"`
- [ ] Suporte completo a navegação por teclado

### Visual
- [ ] Todos os alerts com shimmer interno via `::before` gradiente
- [ ] Progress bar com gradiente da cor do tipo
- [ ] Spinner do loading em CSS puro (sem imagens)
- [ ] Backdrop do modal com `backdrop-filter: blur(12px)`
- [ ] Todas as animações respeitando `prefers-reduced-motion`
- [ ] Box-shadow nos alerts: `0 4px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.07)`

### Documentação
- [ ] Cada página de doc tem pelo menos um demo ao vivo funcional
- [ ] Todos os code blocks com syntax highlighting
- [ ] Navegação anterior/próximo entre páginas
- [ ] Âncoras internas (on this page) para seções longas
- [ ] Responsivo — sidebar vira menu hambúrguer no mobile
- [ ] Mesma estética da landing page (dark, glassmorphism, DM Sans)

---

## EXEMPLO DE COMO A API DEVE FUNCIONAR (validação final)

```javascript
// ✅ Deve funcionar — caso simples
vex.alert.success('Salvo!')

// ✅ Deve funcionar — com todas as opções
vex.alert.error('Falha', {
  title: 'Erro 500',
  duration: 10000,
  actions: [{ label: 'Tentar novamente', variant: 'primary', onClick: (close) => { retry(); close() } }]
})

// ✅ Deve funcionar — loading e update
const id = vex.alert.loading('Enviando...')
await upload()
vex.update(id, { type: 'success', message: 'Enviado!' })

// ✅ Deve funcionar — modal async/await
const ok = await vex.modal.confirm({ title: 'Excluir?', type: 'danger' })
if (ok) deleteItem()

// ✅ Deve funcionar — formulário
const data = await vex.modal.form({
  title: 'Cadastro',
  fields: [
    { name: 'email', type: 'email', required: true },
    { name: 'role', type: 'select', options: ['Admin', 'User'] }
  ]
})

// ✅ Deve funcionar — step flow
const result = await vex.flow([
  { title: 'Início', description: 'Bem-vindo!' },
  { title: 'Dados', fields: [{ name: 'name', type: 'text', required: true }] },
  { title: 'Pronto!', type: 'success' }
])

// ✅ Deve funcionar — drawer
const { close } = vex.drawer({ title: 'Filtros', position: 'right', content: '#filtros' })

// ✅ Deve funcionar — React
const vex = useVex()
const ok = await vex.modal.confirm({ title: 'Tem certeza?' })

// ✅ Deve funcionar — configuração global
vex.configure({ duration: 5000, position: 'bottom', maxStack: 3 })
vex.setTheme('light')
vex.dismissAll()
```

---

## ENTREGÁVEIS ESPERADOS

1. **Todos os arquivos** listados na estrutura de arquivos acima
2. **O código deve rodar** — `npm install && npm run build` deve funcionar sem erros
3. **O site de documentação** deve ser navegável como HTML estático, sem servidor necessário
4. **A landing page** (`docs/index.html`) deve ser idêntica à referência visual (dark, glassmorphism, demos interativos)
5. **TypeScript declarations** completas em `types/index.d.ts`

---

## OBSERVAÇÃO FINAL

A landing page de referência visual já foi criada e aprovada. Todas as páginas de documentação devem seguir exatamente o mesmo design system: mesmas cores, mesmas fontes (DM Sans + JetBrains Mono via Google Fonts), mesmos componentes de código, mesmo estilo de navegação. A consistência visual entre landing e docs é obrigatória.