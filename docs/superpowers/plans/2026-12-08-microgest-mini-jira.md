# MicroGest mini Jira: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transformar o MicroGest num mini Jira pessoal com projetos, issues, quadro Kanban com drag-drop, modal de issue e visão em lista. Tudo salvo no localStorage.

**Architecture:** Um `AppStore` guarda o estado inteiro (`projects`, `issues`, `lastProjectKey`) num `signal`. Ele carrega o estado de um `StorageRepository` (interface + implementação com localStorage) e o salva com um `effect`. `ProjectService` e `IssueService` são a única porta de escrita e expõem leituras com `computed`. As telas são componentes standalone que leem esses services. O drag-drop e o modal usam o Angular CDK.

**Tech Stack:** Angular 22 (standalone, signals), Angular CDK (`drag-drop`, `dialog`), Tailwind 4, Vitest via `@angular/build:unit-test`.

**Spec:** `docs/superpowers/specs/2026-12-08-microgest-mini-jira-design.md`

## Global Constraints

- Sem NgRx, sem bibliotecas de UI (Material, PrimeNG…). Só `@angular/cdk` como dependência nova.
- Interface com pouco texto: status, tipo e prioridade aparecem como símbolo ou cor. Todo botão que tem só ícone leva `aria-label` e `title` com o texto completo em português.
- Símbolos: status `todo` ○, `doing` ◐, `done` ✓; tipo `task` ◆, `bug` 🐞, `story` ▲; prioridade `high` ⇈ (vermelho), `medium` = (âmbar), `low` ⇊ (verde).
- Visual: manter o degradê violeta do `index.html`, texto branco, destaque `violet-300`. Cards claros sobre as colunas.
- Chave de storage única: `microgest:v1`, com formato `{ version: 1, projects, issues, lastProjectKey }`.
- Chave do projeto: `^[A-Z]{2,5}$`, única e fixa depois de criada.
- Colunas fixas, nesta ordem: `todo`, `doing`, `done`.
- Sem sprints, comentários, anexos, ⚙, dashboard ou Ctrl+K nesta versão. O link direto `?issue=MG-4` (opcional no design) também fica para depois.
- Seguir o padrão de nomes do projeto: arquivo `nome.ts` / `nome.html` / `nome.css` / `nome.spec.ts`, e a classe sem o sufixo `Component` (ex.: `Board`).
- Rodar os testes com `npx ng test --watch=false` (um arquivo: `--include=<caminho>`).
- Antes da Task 1: o `git status` tem mudanças do autor ainda não commitadas (header, sidebar, index.html, styles.css). Pergunte ao autor se elas devem ser commitadas antes. Não descarte essas mudanças.

## Review Focus

1. **localStorage corrompido, ausente ou de outra versão:** o app abre vazio e não quebra. Teste na Task 1.
2. **Chave de projeto inválida:** minúsculas são convertidas; chave repetida, com tamanho errado ou com caracteres que não são letras é recusada com erro claro. Teste na Task 3.
3. **Número de issue reutilizado depois de excluir:** criar MG-1, MG-2 e MG-3, excluir MG-3 e criar outra deve gerar MG-4. Teste na Task 4.
4. **URL de projeto que não existe** (`/p/XYZ/board`): redireciona para `/projects`, sem tela quebrada. Teste na Task 5.
5. **Título só com espaços e etiquetas repetidas ou com espaços:** o título é recusado; as etiquetas são normalizadas e deduplicadas. Teste na Task 4.

---

### Task 1: Modelos, repositório, store e configuração base

**Files:**
- Modify: `package.json` (via `npm install @angular/cdk@^22`)
- Modify: `src/app/app.routes.server.ts`: `RenderMode.Prerender` → `RenderMode.Client`
- Create: `src/app/core/models.ts`
- Create: `src/app/core/storage/storage-repository.ts`
- Create: `src/app/core/storage/local-storage-repository.ts`
- Create: `src/app/core/store/app-store.ts`
- Modify: `src/app/app.config.ts`: prover `{ provide: StorageRepository, useClass: LocalStorageRepository }`
- Test: `src/app/core/storage/local-storage-repository.spec.ts`, `src/app/core/store/app-store.spec.ts`

**Interfaces:**
- Produces:
  ```ts
  // models.ts
  export type IssueStatus = 'todo' | 'doing' | 'done';
  export type IssueType = 'task' | 'bug' | 'story';
  export type IssuePriority = 'high' | 'medium' | 'low';
  export const STATUSES: readonly IssueStatus[] = ['todo', 'doing', 'done'];
  export interface Project { id: string; key: string; name: string; color: string; nextNumber: number; createdAt: string; }
  export interface Issue { id: string; projectId: string; number: number; title: string; description: string;
    type: IssueType; priority: IssuePriority; status: IssueStatus; labels: string[]; order: number;
    createdAt: string; updatedAt: string; }
  export interface AppState { version: 1; projects: Project[]; issues: Issue[]; lastProjectKey: string | null; }
  export const EMPTY_STATE: AppState;
  // storage-repository.ts
  export abstract class StorageRepository { abstract load(): AppState; abstract save(state: AppState): void; }
  // app-store.ts
  @Injectable({ providedIn: 'root' }) export class AppStore {
    readonly state: Signal<AppState>;
    update(fn: (s: AppState) => AppState): void;
  }
  ```
  Os ids são gerados com `crypto.randomUUID()`. As datas são strings ISO.

- [ ] **Step 1: Instalar o CDK e trocar o render mode**

Run: `npm install @angular/cdk@^22`. Depois edite `app.routes.server.ts` para `renderMode: RenderMode.Client`.
Expected: `npx ng build` termina sem erro.

- [ ] **Step 2: Escrever os testes do repositório (falhando)**

```ts
describe('LocalStorageRepository', () => {
  beforeEach(() => localStorage.clear());
  it('retorna EMPTY_STATE quando não há nada salvo', () => expect(repo.load()).toEqual(EMPTY_STATE));
  it('salva e carrega o mesmo estado', () => { repo.save(sample); expect(repo.load()).toEqual(sample); });
  it('usa a chave microgest:v1', () => { repo.save(sample); expect(localStorage.getItem('microgest:v1')).not.toBeNull(); });
  it('retorna EMPTY_STATE com JSON corrompido', () => { localStorage.setItem('microgest:v1', '{oops'); expect(repo.load()).toEqual(EMPTY_STATE); });
  it('retorna EMPTY_STATE com version diferente de 1', () => { localStorage.setItem('microgest:v1', JSON.stringify({ ...sample, version: 2 })); expect(repo.load()).toEqual(EMPTY_STATE); });
  it('no servidor, load devolve EMPTY_STATE e save não faz nada', () => { /* TestBed com { provide: PLATFORM_ID, useValue: 'server' } */ });
});
```
O `repo` vem do `TestBed.inject(LocalStorageRepository)`.

- [ ] **Step 3: Rodar e ver falhar**

Run: `npx ng test --watch=false --include=src/app/core/storage/local-storage-repository.spec.ts`
Expected: FAIL (módulo não encontrado).

- [ ] **Step 4: Implementar `models.ts`, `StorageRepository` e `LocalStorageRepository`**

O repositório usa `inject(PLATFORM_ID)` + `isPlatformBrowser`. `load` faz `try/catch` no `JSON.parse` e confere se `version === 1` e se `projects` e `issues` são arrays.

- [ ] **Step 5: Escrever os testes do `AppStore` (falhando)**

```ts
it('inicia com o que o repositório carregou', () => expect(store.state()).toEqual(fakeRepo.loaded));
it('update troca o estado e salva no repositório', () => {
  store.update(s => ({ ...s, lastProjectKey: 'MG' }));
  TestBed.tick();
  expect(fakeRepo.saved.at(-1)?.lastProjectKey).toBe('MG');
});
```
`fakeRepo` é uma classe de teste que estende `StorageRepository`, fornecida no TestBed.

- [ ] **Step 6: Implementar o `AppStore`**

`private readonly _state = signal(inject(StorageRepository).load())`, `state = this._state.asReadonly()`, e um `effect` no construtor que chama `save(this._state())`.

- [ ] **Step 7: Rodar todos os testes de `core/`**

Run: `npx ng test --watch=false --include=src/app/core/**/*.spec.ts`
Expected: PASS

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json src/app/app.routes.server.ts src/app/app.config.ts src/app/core
git commit -m "feat: modelos, repositório localStorage e AppStore"
```

---

### Task 2: Helpers visuais (símbolos, chave da issue, cor da etiqueta)

**Files:**
- Create: `src/app/shared/issue-meta.ts`
- Create: `src/app/shared/label-color.ts` (função + pipe)
- Test: `src/app/shared/issue-meta.spec.ts`, `src/app/shared/label-color.spec.ts`

**Interfaces:**
- Consumes: os tipos de `core/models.ts`.
- Produces:
  ```ts
  export interface SymbolMeta { symbol: string; label: string; colorClass: string; }
  export const STATUS_META: Record<IssueStatus, SymbolMeta>;    // label: 'A fazer' | 'Fazendo' | 'Feito'
  export const TYPE_META: Record<IssueType, SymbolMeta>;        // 'Tarefa' | 'Bug' | 'História'
  export const PRIORITY_META: Record<IssuePriority, SymbolMeta>; // 'Alta' | 'Média' | 'Baixa'; text-red-600 / text-amber-600 / text-green-600
  export function issueKey(projectKey: string, issueNumber: number): string; // 'MG-4'
  export const LABEL_PALETTE: readonly string[]; // 8 classes Tailwind bg-*/text-*
  export function labelColor(label: string): string;
  @Pipe({ name: 'labelColor' }) export class LabelColorPipe { transform(label: string): string; }
  ```

- [ ] **Step 1: Escrever os testes (falhando)**

```ts
it('issueKey monta MG-4', () => expect(issueKey('MG', 4)).toBe('MG-4'));
it('STATUS_META usa ○ ◐ ✓', () => expect(STATUSES.map(s => STATUS_META[s].symbol)).toEqual(['○', '◐', '✓']));
it('TYPE_META usa ◆ 🐞 ▲', () => expect([TYPE_META.task, TYPE_META.bug, TYPE_META.story].map(m => m.symbol)).toEqual(['◆', '🐞', '▲']));
it('PRIORITY_META usa ⇈ = ⇊', () => expect([PRIORITY_META.high, PRIORITY_META.medium, PRIORITY_META.low].map(m => m.symbol)).toEqual(['⇈', '=', '⇊']));
it('labelColor é determinística', () => expect(labelColor('angular')).toBe(labelColor('angular')));
it('labelColor sempre devolve uma cor da paleta', () => ['a', 'css', 'angular', 'bug-ui', ''].forEach(l => expect(LABEL_PALETTE).toContain(labelColor(l))));
it('labelColor espalha nomes diferentes', () => expect(new Set(['a','b','c','d','e','f','g','h'].map(labelColor)).size).toBeGreaterThan(3));
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx ng test --watch=false --include=src/app/shared/**/*.spec.ts`
Expected: FAIL

- [ ] **Step 3: Implementar**

`labelColor`: hash de string (por exemplo, `h = (h * 31 + charCode) >>> 0`) com índice `h % LABEL_PALETTE.length`.

- [ ] **Step 4: Rodar e ver passar**

Mesmo comando. Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/app/shared
git commit -m "feat: símbolos de status/tipo/prioridade e cor de etiqueta"
```

---

### Task 3: ProjectService

**Files:**
- Create: `src/app/core/projects/project.service.ts`
- Test: `src/app/core/projects/project.service.spec.ts`

**Interfaces:**
- Consumes: `AppStore`, `Project`.
- Produces:
  ```ts
  export interface ProjectInput { name: string; key: string; color: string; }
  export type ProjectError = 'key-format' | 'key-taken' | 'name-empty';
  @Injectable({ providedIn: 'root' }) export class ProjectService {
    readonly projects: Signal<Project[]>;          // ordenados por createdAt
    byKey(key: string): Project | undefined;
    create(input: ProjectInput): { ok: true; project: Project } | { ok: false; error: ProjectError };
    update(id: string, changes: { name?: string; color?: string }): void; // a chave nunca muda
    remove(id: string): void;                      // também remove as issues do projeto
    setLast(key: string): void;                    // grava lastProjectKey
    readonly lastKey: Signal<string | null>;
  }
  ```

- [ ] **Step 1: Escrever os testes (falhando)**

O TestBed usa o `fakeRepo` da Task 1.
```ts
it('cria projeto com nextNumber 1', () => { const r = svc.create({ name: 'MicroGest', key: 'MG', color: '#f472b6' }); expect(r.ok && r.project.nextNumber).toBe(1); });
it('converte a chave para maiúsculas e tira espaços', () => { const r = svc.create({ name: 'X', key: ' mg ', color: '#000' }); expect(r.ok && r.project.key).toBe('MG'); });
it.each(['M', 'ABCDEF', 'M1', 'M-G'])('recusa chave %s com key-format', k => expect(svc.create({ name: 'X', key: k, color: '#000' })).toEqual({ ok: false, error: 'key-format' }));
it('recusa chave repetida com key-taken', () => { svc.create({ name: 'A', key: 'MG', color: '#000' }); expect(svc.create({ name: 'B', key: 'mg', color: '#000' })).toEqual({ ok: false, error: 'key-taken' }); });
it('recusa nome vazio ou só espaços', () => expect(svc.create({ name: '   ', key: 'MG', color: '#000' })).toEqual({ ok: false, error: 'name-empty' }));
it('update não altera a chave', () => { /* create, depois update(id, { name: 'Novo' } as any com key) → byKey('MG') continua existindo com o nome novo */ });
it('remove apaga o projeto e as issues dele', () => { /* store com issue do projeto → remove → state().issues sem ela */ });
it('remove limpa lastProjectKey se era o projeto removido', () => { /* setLast('MG'); remove → lastKey() === null */ });
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx ng test --watch=false --include=src/app/core/projects/project.service.spec.ts`
Expected: FAIL

- [ ] **Step 3: Implementar `ProjectService`**

Toda escrita passa por `store.update`.

- [ ] **Step 4: Rodar e ver passar**

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/app/core/projects
git commit -m "feat: ProjectService com validação de chave e exclusão em cascata"
```

---

### Task 4: IssueService

**Files:**
- Create: `src/app/core/issues/issue.service.ts`
- Create: `src/app/core/issues/normalize-labels.ts`
- Test: `src/app/core/issues/issue.service.spec.ts`

**Interfaces:**
- Consumes: `AppStore`, `Issue`, `IssueStatus`, `STATUSES`.
- Produces:
  ```ts
  export interface IssueInput { title: string; description: string; type: IssueType; priority: IssuePriority; status: IssueStatus; labels: string[]; }
  export function normalizeLabels(labels: string[]): string[]; // trim, minúsculas, tira o '#' do começo, sem vazios, sem repetidos, mantém a ordem
  @Injectable({ providedIn: 'root' }) export class IssueService {
    forProject(projectId: string): Signal<Issue[]>;                            // computed
    columns(projectId: string): Signal<Record<IssueStatus, Issue[]>>;          // computed, cada coluna ordenada por order
    get(id: string): Issue | undefined;
    create(projectId: string, input: IssueInput): { ok: true; issue: Issue } | { ok: false; error: 'title-empty' };
    update(id: string, input: IssueInput): { ok: true } | { ok: false; error: 'title-empty' };
    move(id: string, toStatus: IssueStatus, toIndex: number): void;
    remove(id: string): void;
  }
  ```

- [ ] **Step 1: Escrever os testes (falhando)**

```ts
it('cria MG-1, MG-2 em sequência e incrementa nextNumber', ...);
it('não reutiliza número: cria 3, exclui o 3º, o próximo é 4', () => { /* ... */ expect(last.number).toBe(4); });
it('recusa título vazio ou só espaços', () => expect(svc.create(pid, { ...base, title: '  ' })).toEqual({ ok: false, error: 'title-empty' }));
it('nova issue vai para o fim da coluna do status', () => { /* duas em todo → orders 0,1 */ });
it('normalizeLabels', () => expect(normalizeLabels([' Angular', '#css', 'angular', '', 'CSS '])).toEqual(['angular', 'css']));
it('create e update normalizam etiquetas', ...);
it('move entre colunas muda o status e reindexa as duas colunas com order 0..n-1', () => { /* todo:[a,b,c] doing:[d] → move(b,'doing',0) → todo:[a,c] doing:[b,d] */ });
it('move dentro da coluna reordena', () => { /* todo:[a,b,c] → move(c,'todo',0) → [c,a,b] */ });
it('move com toIndex maior que a coluna vai para o fim', ...);
it('update muda updatedAt e mantém createdAt', ...);
it('columns sempre tem as três chaves, mesmo vazias', () => expect(Object.keys(svc.columns(pid)())).toEqual(['todo', 'doing', 'done']));
```
Para criar o projeto antes, use o `ProjectService` real.

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx ng test --watch=false --include=src/app/core/issues/**/*.spec.ts`
Expected: FAIL

- [ ] **Step 3: Implementar**

`create` lê `project.nextNumber`, usa esse valor como `number` e grava `nextNumber + 1` no projeto dentro do mesmo `store.update`. `move` remove a issue da coluna de origem, insere na de destino em `min(toIndex, length)` e reescreve `order` nas duas colunas.

- [ ] **Step 4: Rodar e ver passar**

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/app/core/issues
git commit -m "feat: IssueService com chave sequencial, mover e etiquetas normalizadas"
```

---

### Task 5: Rotas, trilho e barra superior

**Files:**
- Modify: `src/app/app.routes.ts`
- Create: `src/app/core/projects/project-exists.guard.ts`
- Create: `src/app/core/ui/ui-state.ts`
- Modify: `src/app/layouts/dashboard-layout/components/sidebar/sidebar.{ts,html}`
- Modify: `src/app/layouts/dashboard-layout/components/header/header.{ts,html}`
- Delete: `src/app/features/dashboard/*` (o dashboard fica para depois)
- Create (vazios por enquanto, preenchidos nas Tasks 6, 7 e 9): `src/app/features/projects/projects.ts`, `src/app/features/board/board.ts`, `src/app/features/list/list.ts`
- Test: `src/app/app.routes.spec.ts`, `src/app/layouts/dashboard-layout/components/sidebar/sidebar.spec.ts`

**Interfaces:**
- Consumes: `ProjectService.byKey`, `ProjectService.lastKey`, `ProjectService.setLast`, `ProjectService.projects`.
- Produces:
  ```ts
  // rotas, filhas de DashboardLayout:
  //  ''               → redirectTo: () => lastKey existente ? `/p/${lastKey}/board` : '/projects'
  //  'projects'       → Projects
  //  'p/:key/board'   → Board   (canActivate: [projectExistsGuard])
  //  'p/:key/list'    → List    (canActivate: [projectExistsGuard])
  //  '**'             → ''
  // Os componentes de rota recebem `key` por input (withComponentInputBinding() no provideRouter).
  export const projectExistsGuard: CanActivateFn; // sem projeto → UrlTree('/projects'); com projeto → setLast(key) e true
  @Injectable({ providedIn: 'root' }) export class UiState {
    readonly query: WritableSignal<string>;      // busca do header
    readonly currentKey: Signal<string | null>;   // chave do projeto atual, tirada da URL
  }
  ```
  `currentKey` vem dos eventos do Router (`NavigationEnd` → regex `^/p/([A-Z]{2,5})/`) via `toSignal`. Trocar de projeto zera `query`.

- [ ] **Step 1: Escrever os testes de rota (falhando)**

Use `RouterTestingHarness`.
```ts
it('/ sem projetos vai para /projects', async () => { await harness.navigateByUrl('/'); expect(router.url).toBe('/projects'); });
it('/ com lastProjectKey MG vai para /p/MG/board', ...);
it('/p/XYZ/board sem projeto XYZ redireciona para /projects', async () => { await harness.navigateByUrl('/p/XYZ/board'); expect(router.url).toBe('/projects'); });
it('abrir /p/MG/list grava lastProjectKey = MG', ...);
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx ng test --watch=false --include=src/app/app.routes.spec.ts`
Expected: FAIL

- [ ] **Step 3: Implementar rotas, guard e `UiState`. Adicionar `withComponentInputBinding()` em `app.config.ts`**

- [ ] **Step 4: Rodar e ver passar**

Expected: PASS

- [ ] **Step 5: Trilho (sidebar)**

Logo, depois três links com ícone: ☰ `/projects`, ▦ `/p/{currentKey}/board`, ≡ `/p/{currentKey}/list`. Use `routerLinkActive` para destacar (`bg-violet-300/30`). ▦ e ≡ ficam desabilitados (`aria-disabled`, opacidade) quando `currentKey` é nulo. Cada link tem `aria-label` e `title`: "Projetos", "Quadro", "Lista".
Teste: `sidebar.spec.ts` confere os 3 `aria-label` e que ▦ fica `aria-disabled="true"` sem projeto atual.

- [ ] **Step 6: Barra superior (header)**

À esquerda, o seletor de projeto: um botão com bolinha de cor e chave + ▾ que abre um menu (`@angular/cdk/menu` ou um `<details>` simples) com os projetos e um ＋ que leva a `/projects`. No centro, um input de busca com ícone ⌕ ligado a `UiState.query`, só visível quando há projeto atual. À direita, o botão ＋ (`aria-label="Nova issue"`), que chama `IssueDialog.openCreate()` da Task 8. Até lá ele fica desabilitado. Remova os links Dashboard/Servers/Monitoring.

- [ ] **Step 7: Rodar todos os testes e o build**

Run: `npx ng test --watch=false` e `npx ng build`
Expected: PASS / build ok

- [ ] **Step 8: Commit**

```bash
git add -A src/app
git commit -m "feat: rotas por projeto, trilho de ícones e barra superior"
```

---

### Task 6: Tela de projetos

**Files:**
- Modify: `src/app/features/projects/projects.{ts,html,css}`
- Create: `src/app/features/projects/project-form/project-form.{ts,html}`
- Test: `src/app/features/projects/projects.spec.ts`

**Interfaces:**
- Consumes: `ProjectService` (todos os métodos), `ProjectError`.
- Produces: nada consumido por outras tasks.

Comportamento:
- Grade de cards de projeto: bolinha de cor, chave grande e nome. Clicar leva a `/p/KEY/board`. No hover aparecem ✎ (editar nome/cor) e 🗑 (excluir com `confirm()`, mostrando quantas issues serão apagadas).
- Card "＋" abre o formulário reativo inline: nome, chave e cor (`<input type="color">` ou 6 bolinhas prontas). Os erros aparecem como ícone ⚠ com `title`: key-format → "2 a 5 letras", key-taken → "Chave já usada", name-empty → "Nome obrigatório".
- Sem nenhum projeto: estado vazio só com um ＋ grande, com `aria-label="Criar primeiro projeto"`.
- Na edição, o campo de chave aparece desabilitado.

- [ ] **Step 1: Escrever os testes (falhando)**

```ts
it('sem projetos mostra o botão Criar primeiro projeto', ...);
it('criar com chave repetida mostra ⚠ com title "Chave já usada" e não navega', ...);
it('criar válido navega para /p/MG/board', ...);
it('excluir chama confirm e, se confirmado, some da grade', ...); // vi.spyOn(window, 'confirm').mockReturnValue(true)
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx ng test --watch=false --include=src/app/features/projects/**/*.spec.ts`
Expected: FAIL

- [ ] **Step 3: Implementar**

- [ ] **Step 4: Rodar e ver passar**

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/app/features/projects
git commit -m "feat: tela de projetos com criação, edição e exclusão"
```

---

### Task 7: Quadro Kanban com drag-drop

**Files:**
- Modify: `src/app/features/board/board.{ts,html,css}`
- Create: `src/app/features/board/issue-card/issue-card.{ts,html}`
- Create: `src/app/core/issues/filter-issues.ts`
- Test: `src/app/features/board/board.spec.ts`, `src/app/core/issues/filter-issues.spec.ts`

**Interfaces:**
- Consumes: `IssueService.columns`, `IssueService.move`, `ProjectService.byKey`, `UiState.query`, `STATUS_META`, `TYPE_META`, `PRIORITY_META`, `issueKey`, `LabelColorPipe`.
- Produces:
  ```ts
  export function filterIssues(issues: Issue[], projectKey: string, query: string): Issue[]; // casa com o título (sem diferença de maiúsculas) ou com a chave 'MG-4'; query vazia → todas
  // IssueCard: input.required<Issue>() issue, input.required<string>() projectKey; output<string>() open (emite o id)
  // Board: input.required<string>() key; dragDisabled = computed(() => query().trim() !== '')
  ```
  Clicar no card chama `IssueDialog.openEdit(id)` (Task 8). Até a Task 8 existir, só emite o evento.

Comportamento:
- Três colunas `cdkDropList` ligadas por `cdkDropListGroup`. O cabeçalho de cada uma mostra o símbolo do status com `title`, mais a contagem.
- `(cdkDropListDropped)` → `issueService.move(id, statusDaColunaDestino, event.currentIndex)`.
- `[cdkDropListDisabled]="dragDisabled()"`. Com a busca ativa, as colunas mostram as issues filtradas.
- Card: título; embaixo, o símbolo do tipo + a chave à esquerda e a prioridade colorida à direita; até 3 chips `#etiqueta` com `labelColor`. Todos os símbolos com `title`.
- Projeto sem issues: as colunas aparecem vazias e a coluna ○ mostra um ＋ discreto.

- [ ] **Step 1: Escrever os testes (falhando)**

```ts
// filter-issues.spec.ts
it('query vazia devolve tudo', ...);
it('casa com o título sem diferenciar maiúsculas', () => expect(filterIssues(list, 'MG', 'ROTA').map(i => i.number)).toEqual([4]));
it('casa com a chave MG-4', () => expect(filterIssues(list, 'MG', 'mg-4').map(i => i.number)).toEqual([4]));
// board.spec.ts
it('renderiza três colunas com contagens', ...);
it('com query preenchida, dragDisabled é true e as colunas mostram só as filtradas', ...);
it('onDrop chama move com status e índice de destino', ...); // chama o handler direto com um CdkDragDrop falso
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx ng test --watch=false --include=src/app/features/board/**/*.spec.ts --include=src/app/core/issues/filter-issues.spec.ts`
Expected: FAIL

- [ ] **Step 3: Implementar `filterIssues`, `IssueCard` e `Board`**

- [ ] **Step 4: Rodar e ver passar**

Expected: PASS

- [ ] **Step 5: Teste manual**

Run: `npx ng serve`. Crie um projeto, crie issues direto pelo console ou espere a Task 8, arraste os cards entre colunas e dentro delas, recarregue e confirme que a ordem foi mantida.

- [ ] **Step 6: Commit**

```bash
git add src/app/features/board src/app/core/issues/filter-issues*
git commit -m "feat: quadro Kanban com drag-drop e busca"
```

---

### Task 8: Modal de issue (criar, editar, excluir)

**Files:**
- Create: `src/app/features/issue-dialog/issue-dialog.service.ts`
- Create: `src/app/features/issue-dialog/issue-form/issue-form.{ts,html,css}`
- Create: `src/app/features/issue-dialog/label-input/label-input.{ts,html}`
- Modify: `header.ts` (＋ habilitado), `board.ts`, `issue-card` (abrir o modal)
- Test: `src/app/features/issue-dialog/issue-form/issue-form.spec.ts`, `label-input.spec.ts`

**Interfaces:**
- Consumes: `IssueService.create/update/remove/get`, `ProjectService.byKey`, `UiState.currentKey`, `normalizeLabels`, os `*_META`, `LabelColorPipe`.
- Produces:
  ```ts
  @Injectable({ providedIn: 'root' }) export class IssueDialog {
    openCreate(projectKey: string, status?: IssueStatus): void;  // status padrão 'todo'
    openEdit(issueId: string): void;
  }
  export interface IssueFormData { mode: 'create' | 'edit'; projectKey: string; issueId?: string; status?: IssueStatus; }
  // LabelInput: model<string[]>() labels — Enter ou vírgula adiciona; ✕ remove; Backspace com o campo vazio remove a última
  ```

Comportamento:
- Usa `Dialog` do `@angular/cdk/dialog`, com backdrop escuro e o painel centralizado (largura até ~560px, fundo `violet-50`, texto escuro). Esc e o clique fora fecham sem salvar.
- No topo: símbolo do tipo + chave (ou "＋" na criação) e o botão ✕.
- Formulário reativo: título (`required` + validador que recusa só espaços), descrição (textarea), e três grupos de botões de ícone para tipo, prioridade e status (radio visual com `aria-pressed` e `title`), mais o `LabelInput`.
- Rodapé: 🗑 (só na edição, com `confirm()`) à esquerda; ✓ salvar à direita (`aria-label="Salvar"`, desabilitado com o formulário inválido). Ctrl+Enter salva.
- Se o service devolver `title-empty`, mostra ⚠ no campo.

- [ ] **Step 1: Escrever os testes (falhando)**

```ts
it('no modo create, salvar com título válido chama IssueService.create e fecha', ...);
it('título só com espaços deixa o ✓ desabilitado', ...);
it('no modo edit, carrega os valores da issue e salvar chama update', ...);
it('🗑 com confirm=true chama remove e fecha', ...);
// label-input
it('Enter adiciona etiqueta normalizada e ignora repetida', ...);
it('Backspace com o campo vazio remove a última', ...);
```
`DialogRef` e `DIALOG_DATA` são mockados no TestBed.

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx ng test --watch=false --include=src/app/features/issue-dialog/**/*.spec.ts`
Expected: FAIL

- [ ] **Step 3: Implementar `IssueDialog`, `IssueForm` e `LabelInput`; ligar o ＋ do header e o clique do card**

- [ ] **Step 4: Rodar todos os testes**

Run: `npx ng test --watch=false`
Expected: PASS

- [ ] **Step 5: Teste manual**

`npx ng serve`: criar pelo ＋, editar pelo card, adicionar etiquetas e conferir as cores no card, excluir, fechar com Esc.

- [ ] **Step 6: Commit**

```bash
git add src/app/features/issue-dialog src/app/features/board src/app/layouts
git commit -m "feat: modal central de issue com etiquetas de cor automática"
```

---

### Task 9: Visão em lista

**Files:**
- Modify: `src/app/features/list/list.{ts,html,css}`
- Test: `src/app/features/list/list.spec.ts`

**Interfaces:**
- Consumes: `IssueService.forProject`, `filterIssues`, `UiState.query`, `IssueDialog.openEdit`, os `*_META`, `issueKey`, `LabelColorPipe`.
- Produces: nada.

Comportamento:
- Tabela com as colunas: tipo (símbolo), chave, título, status (símbolo), prioridade (símbolo), etiquetas e atualizado (data curta `dd/MM`). Os cabeçalhos são ícones ou abreviações com `title`.
- Clicar num cabeçalho ordena: um clique ascendente, o segundo descendente, indicado por ▴/▾. Ordem padrão: chave descendente (as mais novas primeiro). Status ordena por `todo < doing < done`; prioridade por `high < medium < low`.
- Clicar numa linha abre `openEdit`. A busca do header filtra.
- Lista vazia: ＋ central que chama `openCreate`.

- [ ] **Step 1: Escrever os testes (falhando)**

```ts
it('ordem padrão: número decrescente', ...);
it('clicar em prioridade ordena high→low; clicar de novo inverte', ...);
it('a query filtra as linhas', ...);
it('clicar na linha chama IssueDialog.openEdit com o id', ...);
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx ng test --watch=false --include=src/app/features/list/list.spec.ts`
Expected: FAIL

- [ ] **Step 3: Implementar**

A ordenação fica num `computed` sobre `sortKey` e `sortDir` (signals).

- [ ] **Step 4: Rodar todos os testes e o build**

Run: `npx ng test --watch=false` e `npx ng build`
Expected: PASS / build ok

- [ ] **Step 5: Commit**

```bash
git add src/app/features/list
git commit -m "feat: visão em lista com ordenação"
```
