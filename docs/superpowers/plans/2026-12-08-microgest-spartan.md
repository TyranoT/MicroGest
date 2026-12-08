# MicroGest: adoção do Spartan UI (plano de implementação)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar as peças de interface feitas à mão do MicroGest por componentes do Spartan UI (brain + helm), mantendo o comportamento e a identidade violeta.

**Architecture:** O `@spartan-ng/cli` gera os componentes helm em `libs/ui/<nome>`, com alias `@spartan-ng/helm/<nome>` no `tsconfig`. As variáveis de tema do Spartan ficam em `src/theme.css`, importado pelo `styles.css` logo depois do Tailwind. Cada tela troca suas peças por diretivas e componentes `hlm*`. Os services (`core/`) não mudam.

**Tech Stack:** Angular 22.3, Angular CDK 22 (o drag-drop continua), Tailwind 4.3, `@spartan-ng/brain` 1.11.3, `@spartan-ng/cli` 1.11.3, `@ng-icons/core` + `@ng-icons/lucide`, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-08-microgest-spartan-design.md` (complementa `2026-12-08-microgest-mini-jira-design.md`)

## Global Constraints

- Trabalhar no branch `feat/mini-jira`. Não fazer merge, push nem PR.
- Comportamento igual: a suíte atual (105 testes) continua verde a cada task. Só mudam os seletores que dependiam de `title` ou de `window.confirm`.
- Interface com pouco texto: os símbolos ○ ◐ ✓, ◆ 🐞 ▲ e ⇈ = ⇊ continuam Unicode. Os ícones de ação usam Lucide via `ng-icon`. Todo controle só com ícone tem `aria-label` e **Tooltip** do Spartan com o texto completo, em português. Sem `title` nativo onde houver tooltip, para não aparecerem dois balões.
- Tema violeta: `--primary` violeta 600, `--primary-foreground` branco, `--ring` violeta 300, `--background` transparente (o degradê do `body` continua), `--foreground` branco, `--card`/`--popover` violeta 50 com `*-foreground` violeta 950, `--muted` violeta 100, `--muted-foreground` violeta 700, `--accent` violeta 200, `--border`/`--input` violeta 200, `--destructive` vermelho 600. Tema único, sem `.dark`.
- O drag-drop continua com `@angular/cdk/drag-drop`.
- A API pública `IssueDialog.openCreate(projectKey, status?)` e `openEdit(issueId)` não muda.
- Antes de usar cada componente, consulte a API real pelo MCP do Spartan (`spartan_components_get <nome>`) ou pelo código gerado em `libs/ui/<nome>`. Não confie em exemplos de memória; o Spartan mudou bastante entre versões.
- Testes: `npx ng test --watch=false`; build: `npx ng build`.

## Review Focus

1. **Foco e teclado no modal:** abrir o modal pelo ＋ põe o foco no título, Esc fecha sem salvar, e Tab não escapa do modal. Teste na Task 4.
2. **Confirmação de exclusão cancelada:** fechar o Alert Dialog por ✕, Esc ou clique fora **não** exclui nada. Teste na Task 4.
3. **Contraste no degradê:** texto e ícones sobre o fundo violeta continuam claros (`--foreground` branco), e os textos dentro de card/popover continuam escuros. Verificação visual na Task 7.
4. **Drag-drop com Card do Spartan:** trocar a casca do card não pode quebrar o `cdkDrag` (o card ainda arrasta, o placeholder aparece e o clique abre o modal). Teste e verificação na Task 6.
5. **Toggle Group sem desmarcar:** clicar no tipo, prioridade ou status já selecionado não pode deixar o campo vazio. Teste na Task 5.

---

### Task 1: Base do Spartan (dependências, tema violeta, ícones, MCP)

**Files:**
- Modify: `src/index.html`, `src/styles.css`: antes de qualquer coisa, essas mudanças do autor (fontes e degradê) precisam virar um commit próprio. **Só faça isso com o OK do autor**, já pedido na entrega do plano.
- Modify: `package.json`, `package-lock.json`, `tsconfig.json` (aliases `@spartan-ng/helm/*`), `components.json` (criado pelo CLI)
- Create: `src/theme.css`
- Modify: `src/styles.css` (só duas linhas de `@import`)
- Create: `.mcp.json`
- Create: `libs/ui/utils`, `libs/ui/icon` (se o CLI gerar)

**Interfaces:**
- Produces: alias `@spartan-ng/helm/<nome>` para cada componente gerado; classes Tailwind `bg-primary`, `text-primary-foreground`, `bg-card`, `text-card-foreground`, `border-border`, `ring-ring` etc. funcionando com o violeta.

- [ ] **Step 1: Commit do WIP do autor (se autorizado)**

```bash
git add src/index.html src/styles.css
git commit -m "chore: fontes e fundo violeta (alterações do autor)"
```

- [ ] **Step 2: Instalar dependências**

Run: `npm i @spartan-ng/brain@1.11.3 class-variance-authority tw-animate-css luxon @ng-icons/core @ng-icons/lucide` e `npm i -D @spartan-ng/cli@1.11.3`
Expected: sem conflito de peer com Angular 22.

- [ ] **Step 3: Rodar o init do Spartan**

Run: `npx ng g @spartan-ng/cli:init --theme=neutral --stylesEntryPoint=src/styles.css`
Expected: cria o `components.json` (com `componentsPath: libs/ui` e `importAlias: @spartan-ng/helm`) e insere no `styles.css` o `@import "@spartan-ng/brain/hlm-tailwind-preset.css"` e o bloco `:root` neutro.

- [ ] **Step 4: Mover o tema para `src/theme.css` e pintar de violeta**

Tire o bloco `:root` (e o `:root.dark`, se houver) do `styles.css` e leve para `src/theme.css`, com os valores da seção Global Constraints (em `oklch` ou hex). O `styles.css` fica com `@import 'tailwindcss';`, `@import '@spartan-ng/brain/hlm-tailwind-preset.css';`, `@import './theme.css';` e o resto do conteúdo do autor. Remova o `.dark`.

- [ ] **Step 5: Registrar o MCP do Spartan**

```json
{ "mcpServers": { "spartan-ui": { "command": "npx", "args": ["-y", "@spartan-ng/mcp"] } } }
```
em `.mcp.json` na raiz.

- [ ] **Step 6: Verificar**

Run: `npx ng build` e `npx ng test --watch=false`
Expected: build ok; 105 testes passam; `dist/.../styles-*.css` contém `--primary`.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json tsconfig.json components.json src/styles.css src/theme.css .mcp.json libs
git commit -m "chore: instala Spartan UI com tema violeta"
```

---

### Task 2: Button, Input, Textarea, Label e ícones Lucide

**Files:**
- Generate: `npx ng g @spartan-ng/cli:ui button`, `input`, `textarea`, `label`, `icon` (aceite o diretório padrão)
- Modify: `header.html/.ts`, `sidebar.html/.ts`, `projects.html/.ts`, `project-form.html/.ts`, `board.html/.ts`, `issue-form.html/.ts`, `label-input.html/.ts`, `list.html/.ts`
- Modify: `src/components.css`: remover `.field`, `.btn-primary`, `.btn-ghost`, `.icon-btn` quando não houver mais uso
- Test: specs existentes, mais um teste novo em `header.spec.ts` e outro em `project-form`/`projects.spec.ts`

**Interfaces:**
- Consumes: `@spartan-ng/helm/button` (`HlmButton`, `hlmBtn`, `variant`, `size`), `@spartan-ng/helm/input` (`hlmInput`), `@spartan-ng/helm/textarea`, `@spartan-ng/helm/label`, `@spartan-ng/helm/icon` + `provideIcons` / `NgIcon` de `@ng-icons/core`, ícones `lucidePlus`, `lucideX`, `lucideTrash2`, `lucidePencil`, `lucideSearch`, `lucideChevronDown`, `lucideFolderKanban` (☰ projetos), `lucideKanban` (▦ quadro), `lucideList` (≡ lista), `lucideCheck` (✓ salvar).
- Produces: nada novo para outras tasks além das diretivas geradas.

Mapa de variantes: ＋ do header e ✓ salvar → `variant="default"`; ✕ fechar/cancelar → `variant="ghost" size="icon"`; ✎ e 🗑 → `variant="ghost" size="icon-sm"` (o 🗑 com `text-destructive`); ＋ grande do estado vazio e o card "＋ Novo projeto" → `variant="outline"` com borda tracejada.

- [ ] **Step 1: Escrever os testes novos (falhando)**

```ts
// header.spec.ts
it('o ＋ é um botão do Spartan', async () => {
  currentKey.set('MG');
  const { el } = await render();
  expect(el.querySelector('[aria-label="Nova issue"]')?.getAttribute('data-slot')).toBe('button');
});
// projects.spec.ts
it('os campos do formulário usam hlmInput', async () => {
  await render();
  await click('Criar primeiro projeto');
  expect(byLabel('Nome')?.hasAttribute('hlmInput')).toBe(true);
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx ng test --watch=false --include=src/app/layouts/**/*.spec.ts --include=src/app/features/projects/**/*.spec.ts`
Expected: FAIL nos dois testes novos.

- [ ] **Step 3: Gerar os componentes e trocar botões, campos e ícones de ação em todas as telas listadas**

- [ ] **Step 4: Rodar a suíte inteira e o build**

Run: `npx ng test --watch=false` e `npx ng build`
Expected: PASS / ok

- [ ] **Step 5: Commit**

```bash
git add -A libs src/app src/components.css tsconfig.json components.json
git commit -m "feat(ui): botões, campos e ícones do Spartan"
```

---

### Task 3: Tooltip no lugar do `title`

**Files:**
- Generate: `npx ng g @spartan-ng/cli:ui tooltip`
- Modify: todos os templates que hoje têm `title=` ou `[title]=` em controles só com ícone ou em símbolos (sidebar, header, board, issue-card, issue-form, label-input, list, projects, project-form)
- Test: `sidebar.spec.ts`, `projects.spec.ts`, `board.spec.ts`, `issue-form.spec.ts` (troca de seletor), e um teste novo em `sidebar.spec.ts`

**Interfaces:**
- Consumes: `@spartan-ng/helm/tooltip` (confira pelo MCP se a API é a diretiva `[hlmTooltip]` ou trigger + conteúdo).
- Produces: nada.

Regra: o texto do tooltip é o mesmo que está hoje no `title`. O `aria-label` continua. Remova o `title`. Símbolos informativos (○, ◆, ⇈, ⚠) ganham tooltip no próprio `span`, com `aria-label`.

- [ ] **Step 1: Ajustar os testes que usam `[title="…"]` para `[aria-label="…"]` e escrever o teste novo (falhando)**

```ts
// sidebar.spec.ts
it('os atalhos não usam mais title nativo', async () => {
  currentKey.set('MG');
  const el = await render();
  expect(link(el, 'Quadro').hasAttribute('title')).toBe(false);
});
```
Os ⚠ de erro do formulário de projeto passam a ser buscados por `[aria-label="Chave já usada"]` e `[aria-label="2 a 5 letras"]`. Os do board, por `[aria-label="A fazer"]`, `[aria-label="Tarefa"]` e `[aria-label="Média"]`.

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx ng test --watch=false --include=src/app/layouts/dashboard-layout/components/sidebar/sidebar.spec.ts`
Expected: FAIL no teste novo.

- [ ] **Step 3: Gerar o tooltip e trocar os `title`**

- [ ] **Step 4: Suíte e build**

Run: `npx ng test --watch=false` e `npx ng build`. Depois, `grep -rn 'title=' src/app --include=*.html` só pode mostrar `formControlName="title"` e afins, nenhum atributo `title`.
Expected: PASS / ok / grep limpo

- [ ] **Step 5: Commit**

```bash
git add -A libs src/app
git commit -m "feat(ui): tooltips do Spartan no lugar do title nativo"
```

---

### Task 4: Dialog e Alert Dialog (modal da issue e confirmações)

**Files:**
- Generate: `npx ng g @spartan-ng/cli:ui dialog`, `alert-dialog`
- Modify: `src/app/features/issue-dialog/issue-dialog.service.ts`, `issue-form/issue-form.{ts,html}`, `issue-form.spec.ts`
- Create: `src/app/shared/confirm/confirm.service.ts`, `src/app/shared/confirm/confirm-dialog.{ts,html}`, `confirm-dialog.spec.ts`
- Modify: `projects.ts`, `projects.spec.ts`, `issue-form.ts`
- Modify: `src/components.css`: remover `.issue-dialog-backdrop` se o overlay do Spartan já escurece o fundo

**Interfaces:**
- Consumes: `HlmDialogService` (`@spartan-ng/helm/dialog`), contexto e ref do dialog do brain (confira pelo MCP: `injectBrnDialogContext`, `BrnDialogRef`), componentes do `@spartan-ng/helm/alert-dialog`.
- Produces:
  ```ts
  @Injectable({ providedIn: 'root' }) export class ConfirmService {
    /** Abre o Alert Dialog; resolve true só no ✓. ✕, Esc ou clique fora → false. */
    ask(message: string, options?: { destructive?: boolean }): Promise<boolean>;
  }
  ```
  `IssueDialog` mantém `openCreate(projectKey, status?)` e `openEdit(issueId)`. O `IssueForm` passa a ler `IssueFormData` do contexto do dialog do Spartan, e não mais de `DIALOG_DATA`.

- [ ] **Step 1: Escrever os testes (falhando)**

```ts
// confirm-dialog.spec.ts (abre via ConfirmService real, num TestBed com o overlay)
it('✓ resolve true', async () => { const p = svc.ask('Excluir MG-1?'); await click('Confirmar'); expect(await p).toBe(true); });
it('✕ resolve false', async () => { const p = svc.ask('Excluir MG-1?'); await click('Cancelar'); expect(await p).toBe(false); });
it('Esc resolve false', async () => { const p = svc.ask('x'); pressEscape(); expect(await p).toBe(false); });
it('mostra a mensagem', async () => { svc.ask('Excluir MG-1?'); expect(document.body.textContent).toContain('Excluir MG-1?'); });
// issue-form.spec.ts: trocar o mock de DialogRef/DIALOG_DATA pelos equivalentes do brain; trocar vi.spyOn(window,'confirm') por um ConfirmService falso { ask: vi.fn().mockResolvedValue(true|false) }
it('🗑 cancelado não remove', async () => { confirmAsk.mockResolvedValue(false); await click('Excluir issue'); expect(issues.get(id)).toBeDefined(); });
it('ao abrir, o foco vai para o título', ...); // document.activeElement tem aria-label "Título"
// projects.spec.ts: mesma troca de confirm por ConfirmService falso
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx ng test --watch=false --include=src/app/shared/confirm/**/*.spec.ts --include=src/app/features/issue-dialog/**/*.spec.ts --include=src/app/features/projects/**/*.spec.ts`
Expected: FAIL

- [ ] **Step 3: Implementar `ConfirmService` e `ConfirmDialog`, e migrar `IssueDialog` e `IssueForm` para o Dialog do Spartan**

Os botões do `ConfirmDialog` usam `aria-label` "Confirmar" e "Cancelar"; com `destructive`, o ✓ usa `variant="destructive"`. `Projects.remove` e `IssueForm.remove` passam a `await confirm.ask(...)`. O modal mantém largura até ~560px e a aparência `bg-card text-card-foreground`.

- [ ] **Step 4: Suíte, build e teste manual**

Run: `npx ng test --watch=false` e `npx ng build`. Depois `npx ng serve`: abrir pelo ＋ (foco no título), Esc fecha, Ctrl+Enter salva, 🗑 → Alert Dialog → ✕ não exclui, ✓ exclui.
Expected: PASS / ok / comportamento confirmado

- [ ] **Step 5: Commit**

```bash
git add -A libs src/app src/components.css
git commit -m "feat(ui): modal e confirmações com Dialog e Alert Dialog do Spartan"
```

---

### Task 5: Dropdown Menu, Toggle Group e Badge

**Files:**
- Generate: `npx ng g @spartan-ng/cli:ui dropdown-menu`, `toggle-group`, `badge`
- Modify: `header.{ts,html}` (seletor de projeto), `issue-form.{ts,html,css}` (tipo/prioridade/status), `issue-card.html`, `label-input.html`, `list.html` (etiquetas)
- Test: `header.spec.ts`, `issue-form.spec.ts`, `label-input.spec.ts`

**Interfaces:**
- Consumes: `@spartan-ng/helm/dropdown-menu`, `@spartan-ng/helm/toggle-group` (seleção única, ligada ao `FormControl` de cada campo), `@spartan-ng/helm/badge`, `labelColor` (Task 2 do plano original) aplicado como classe extra no badge.
- Produces: nada.

- [ ] **Step 1: Escrever os testes (falhando)**

```ts
// issue-form.spec.ts
it('clicar no tipo já selecionado não deixa o campo vazio', async () => {
  setup(); await render({ mode: 'create', projectKey: 'MG' });
  await click('Tarefa'); await click('Tarefa');
  await typeTitle('x'); await click('Salvar');
  expect(issues.forProject(pid)()[0].type).toBe('task');
});
// header.spec.ts
it('o seletor abre um menu com os projetos', async () => {
  currentKey.set('MG'); const { fixture } = await render();
  (document.querySelector('[aria-label="Trocar projeto"]') as HTMLElement).click(); await fixture.whenStable();
  expect(document.querySelector('[role="menu"]')?.textContent).toContain('MicroGest');
});
// label-input.spec.ts
it('as etiquetas são badges do Spartan', async () => {
  expect(fixture.nativeElement.querySelector('[data-slot="badge"]')?.textContent).toContain('#angular');
});
```
(Confira o `data-slot` real do badge no código gerado e ajuste o seletor antes de rodar.)

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx ng test --watch=false --include=src/app/layouts/**/*.spec.ts --include=src/app/features/issue-dialog/**/*.spec.ts`
Expected: FAIL nos testes novos

- [ ] **Step 3: Implementar**

Troque o CDK Menu pelo Dropdown Menu do Spartan, os `choice-group` por Toggle Group (removendo `issue-form.css` se ficar vazio), e os chips de etiqueta por Badge. Remova o import de `@angular/cdk/menu`.

- [ ] **Step 4: Suíte e build**

Expected: PASS / ok

- [ ] **Step 5: Commit**

```bash
git add -A libs src/app
git commit -m "feat(ui): menu de projetos, seletores e etiquetas com Spartan"
```

---

### Task 6: Card e Table

**Files:**
- Generate: `npx ng g @spartan-ng/cli:ui card`, `table`
- Modify: `projects.html` (cards de projeto), `issue-card.{ts,html}`, `list.{html,css}`
- Test: `board.spec.ts`, `list.spec.ts`, `projects.spec.ts`

**Interfaces:**
- Consumes: `@spartan-ng/helm/card`, `@spartan-ng/helm/table`.
- Produces: nada. O `IssueCard` mantém seletor, inputs (`issue`, `projectKey`), output `open` e os atributos de host (`data-issue`, `role="button"`, `tabindex`, `aria-label`).

- [ ] **Step 1: Escrever os testes (falhando)**

```ts
// board.spec.ts
it('o card de issue usa o Card do Spartan e continua arrastável', async () => {
  add('a'); await fixture.whenStable();
  const card = column('todo').querySelector('[data-issue]') as HTMLElement;
  expect(card.querySelector('[data-slot="card"]')).not.toBeNull();
  expect(card.classList).toContain('cdk-drag');
});
// list.spec.ts
it('a lista usa a Table do Spartan', ...); // querySelector('[data-slot="table"]') não nulo
```
(Confira os `data-slot` reais no código gerado.)

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx ng test --watch=false --include=src/app/features/board/**/*.spec.ts --include=src/app/features/list/**/*.spec.ts`
Expected: FAIL nos testes novos

- [ ] **Step 3: Implementar**

- [ ] **Step 4: Suíte, build e teste manual do drag-drop**

`npx ng serve`: arrastar entre colunas e dentro delas, ver o placeholder, clicar abre o modal, recarregar mantém a ordem.
Expected: PASS / ok / ok

- [ ] **Step 5: Commit**

```bash
git add -A libs src/app
git commit -m "feat(ui): cards e tabela com Spartan"
```

---

### Task 7: Limpeza e verificação visual

**Files:**
- Modify: `src/components.css` (remover o que sobrou sem uso; apagar o arquivo e a entrada no `angular.json` se ficar vazio), `package.json` (só se algo ficou sem uso)
- Modify: `docs/superpowers/specs/2026-12-08-microgest-mini-jira-design.md`: no antiobjetivo "sem bibliotecas de UI", anotar a exceção do Spartan com link para o design do Spartan

- [ ] **Step 1: Procurar sobras**

Run: `grep -rnE "btn-primary|btn-ghost|icon-btn|class=\"field|choice-group|cdk/menu|cdk/dialog|confirm\(" src/app`
Expected: nenhuma ocorrência (o `@angular/cdk/drag-drop` continua).

- [ ] **Step 2: Remover as sobras, rodar a suíte e o build**

Expected: PASS / ok

- [ ] **Step 3: Verificação visual com `npx ng serve`**

Percorra: estado vazio → criar projeto → quadro → criar 3 issues pelo ＋ → arrastar → abrir e editar → etiquetas coloridas → lista ordenando → excluir com Alert Dialog. Confira o contraste (texto claro no degradê, escuro dentro de card, popover e modal), os tooltips em todos os ícones, e que nenhum controle mostra texto quando o ícone basta.
Expected: tudo legível e funcionando

- [ ] **Step 4: Commit**

```bash
git add -A src angular.json docs
git commit -m "chore: remove estilos manuais substituídos pelo Spartan"
```
