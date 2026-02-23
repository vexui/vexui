# PROMPT DE INICIALIZAÇÃO — VexUI

---

## 🗂 CONTEXTO DA SESSÃO

Você está iniciando a construção da biblioteca **VexUI** a partir de uma pasta raiz já existente chamada `vexui/`.

Essa pasta já contém 3 arquivos de referência que você **DEVE ler completamente antes de escrever qualquer linha de código**:

```
vexui/
├── prompt.md       ← Especificação técnica completa da biblioteca
├── README.md       ← Documentação de todas as funcionalidades
└── index.html      ← Landing page visual de referência (design system)
```

---

## 📋 ORDEM DE LEITURA OBRIGATÓRIA

Antes de criar qualquer arquivo, execute esta sequência:

1. **Leia `vexui/prompt.md`** — contém a especificação técnica completa:
   - Estrutura de arquivos a criar
   - Interfaces TypeScript de cada módulo
   - Comportamentos obrigatórios de cada componente
   - HTML exato de cada elemento
   - Tokens CSS com valores definidos
   - Checklist de qualidade

2. **Leia `vexui/README.md`** — contém a documentação de funcionalidades:
   - Todos os tipos de alert e suas diferenças
   - Todos os tipos de modal e quando usar cada um
   - Funcionalidades exclusivas (Step Flow, Drawer, Inline Prompt, Histórico)
   - Exemplos de uso da API
   - Tabela de opções de cada componente

3. **Analise `vexui/index.html`** — é a landing page e o design system visual:
   - Paleta de cores exata (extraia os valores CSS das variáveis)
   - Estilo dos componentes (glassmorphism, border-radius, animações)
   - Estrutura HTML dos alerts e modais já implementada ali
   - Identidade visual que TODAS as páginas de documentação devem seguir

---

## 🎯 SUA MISSÃO

Após ler os 3 arquivos, construa a biblioteca VexUI **completa** seguindo exatamente a estrutura definida em `prompt.md`.

### Estrutura final esperada:

```
vexui/
├── prompt.md                     ← (já existe, não alterar)
├── README.md                     ← (já existe, não alterar)
├── index.html                    ← (já existe, não alterar)
│
├── package.json                  ← CRIAR
├── tsup.config.ts                ← CRIAR
├── tsconfig.json                 ← CRIAR
├── .npmignore                    ← CRIAR
├── CHANGELOG.md                  ← CRIAR
│
├── src/
│   ├── index.ts                  ← CRIAR — entry point, exporta `vex`
│   ├── core/
│   │   ├── alert.ts              ← CRIAR
│   │   ├── modal.ts              ← CRIAR
│   │   ├── drawer.ts             ← CRIAR
│   │   ├── flow.ts               ← CRIAR
│   │   ├── queue.ts              ← CRIAR
│   │   ├── history.ts            ← CRIAR
│   │   ├── theme.ts              ← CRIAR
│   │   └── a11y.ts               ← CRIAR
│   ├── themes/
│   │   ├── tokens.css            ← CRIAR
│   │   ├── glass.css             ← CRIAR
│   │   ├── flat.css              ← CRIAR
│   │   ├── outline.css           ← CRIAR
│   │   ├── minimal.css           ← CRIAR
│   │   ├── neon.css              ← CRIAR
│   │   └── pastel.css            ← CRIAR
│   └── adapters/
│       ├── react.ts              ← CRIAR
│       ├── vue.ts                ← CRIAR
│       └── svelte.ts             ← CRIAR
│
├── types/
│   └── index.d.ts                ← CRIAR — TypeScript declarations
│
├── tests/
│   ├── unit/
│   │   ├── alert.test.ts         ← CRIAR
│   │   ├── modal.test.ts         ← CRIAR
│   │   └── queue.test.ts         ← CRIAR
│   └── e2e/
│       └── basic.spec.ts         ← CRIAR
│
└── docs/
    ├── _layout.html              ← CRIAR — template base reutilizável
    ├── guide/
    │   ├── getting-started.html  ← CRIAR
    │   ├── alerts.html           ← CRIAR
    │   ├── modals.html           ← CRIAR
    │   ├── step-flow.html        ← CRIAR
    │   ├── drawer.html           ← CRIAR
    │   ├── theming.html          ← CRIAR
    │   └── accessibility.html    ← CRIAR
    ├── api/
    │   └── reference.html        ← CRIAR
    └── examples/
        └── index.html            ← CRIAR
```

---

## ⚙️ REGRAS DE EXECUÇÃO

### Ordem de criação (siga esta sequência):

**Fase 1 — Base do projeto**
```
package.json → tsconfig.json → tsup.config.ts → .npmignore
```

**Fase 2 — Core da biblioteca**
```
src/core/a11y.ts
src/core/theme.ts
src/core/queue.ts
src/core/history.ts
src/core/alert.ts
src/core/modal.ts
src/core/drawer.ts
src/core/flow.ts
src/index.ts
```

**Fase 3 — CSS / Temas**
```
src/themes/tokens.css   ← PRIMEIRO (base de todos)
src/themes/glass.css
src/themes/flat.css
src/themes/neon.css
src/themes/minimal.css
src/themes/pastel.css
src/themes/outline.css
```

**Fase 4 — Adapters e tipos**
```
src/adapters/react.ts
src/adapters/vue.ts
src/adapters/svelte.ts
types/index.d.ts
```

**Fase 5 — Testes**
```
tests/unit/alert.test.ts
tests/unit/modal.test.ts
tests/unit/queue.test.ts
tests/e2e/basic.spec.ts
```

**Fase 6 — Documentação**
```
docs/_layout.html         ← PRIMEIRO (template base)
docs/guide/getting-started.html
docs/guide/alerts.html
docs/guide/modals.html
docs/guide/step-flow.html
docs/guide/drawer.html
docs/guide/theming.html
docs/guide/accessibility.html
docs/api/reference.html
docs/examples/index.html
```

---

## 🚨 REGRAS INEGOCIÁVEIS

### Sobre o código:
- **Zero dependências externas** no core — nem `uuid`, nem `lodash`, nada
- **TypeScript estrito** — sem `any` implícito, sem `@ts-ignore`
- **SSR safe** — verificar `typeof document !== 'undefined'` antes de qualquer DOM
- **IDs únicos** via `crypto.randomUUID()` com fallback para `Math.random().toString(36).slice(2,9)`
- Todo método público com **JSDoc** completo

### Sobre o visual:
- **Extraia as cores EXATAMENTE** do `index.html` — não invente valores
- **Glassmorphism** em todos os componentes: `backdrop-filter: blur(var(--vex-blur))`
- **Animação de entrada** sempre com `cubic-bezier(0.34, 1.45, 0.64, 1)` para efeito elástico
- **Shimmer** em alerts e modais via `::before` com gradiente diagonal

### Sobre a documentação:
- Cada página de doc usa **exatamente o mesmo design** da `index.html`
- Mesmas fontes: `DM Sans` + `JetBrains Mono` via Google Fonts
- Mesmas CSS variables de cor
- Todo code block com **syntax highlighting manual** via `<span class="kw">`, `<span class="fn">`, etc.
- Cada página tem um **demo ao vivo funcional** embutido — não apenas código estático

### Sobre acessibilidade:
- `role="alert"` em todos os alerts
- `role="dialog"` + `aria-modal="true"` em todos os modais
- **Focus trap** completo em modais e drawers
- Foco restaurado ao elemento anterior ao fechar
- `prefers-reduced-motion` respeitado no CSS

---

## ✅ CHECKLIST DE VALIDAÇÃO FINAL

Antes de considerar a tarefa concluída, confirme:

**Core:**
- [ ] `vex.alert.success('msg')` funciona sem configuração
- [ ] `vex.alert.loading('msg')` exibe spinner e pode ser atualizado com `vex.update(id, opts)`
- [ ] `await vex.modal.confirm({...})` retorna `true` ou `false`
- [ ] `await vex.modal.form({...})` retorna o objeto com os dados ou `null`
- [ ] `await vex.flow([...])` executa wizard multi-etapa e retorna dados acumulados
- [ ] `vex.drawer({...})` abre painel lateral sem bloquear a página
- [ ] `vex.dismissAll()` fecha tudo sem erros
- [ ] `vex.history.get()` retorna array de notificações passadas

**Temas:**
- [ ] `import 'vexui/themes/neon.css'` muda o visual globalmente
- [ ] `vex.setTheme('light')` funciona
- [ ] Tokens CSS sobrescrevíveis no `:root` do projeto do usuário

**Adapters:**
- [ ] `import { useVex } from 'vexui/react'` funciona em React 18
- [ ] `import VexUI from 'vexui/vue'` + `app.use(VexUI)` funciona em Vue 3

**Build:**
- [ ] `npm run build` gera `dist/vexui.esm.js`, `dist/vexui.cjs.js`, `dist/vexui.umd.js`
- [ ] `dist/vexui.css` gerado corretamente

**Docs:**
- [ ] Todas as páginas HTML navegáveis sem servidor (file://)
- [ ] Sidebar com link ativo destacado na página atual
- [ ] Demos ao vivo funcionando em cada página
- [ ] Design idêntico ao `index.html`

---

## 💬 COMO REPORTAR PROGRESSO

A cada fase concluída, liste os arquivos criados e confirme com:

```
✅ Fase [N] concluída — [N] arquivos criados
Próximo: [nome da próxima fase]
```

Se encontrar alguma ambiguidade nas especificações do `prompt.md` ou `README.md`, tome a decisão que for mais consistente com o que está no `index.html` e documente a decisão como comentário no código.

---

## 🚀 INICIE AGORA

Leia os 3 arquivos (`prompt.md`, `README.md`, `index.html`) e comece pela **Fase 1**.