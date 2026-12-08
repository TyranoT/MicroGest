# MicroGest: adoção do Spartan UI (design)

Data: 08/12/2026 · Status: rascunho para aprovação · Complementa `2026-12-08-microgest-mini-jira-design.md`

## Intenção e porquê

O autor quer usar o **Spartan UI** (`@spartan-ng/brain` + componentes *helm* em Tailwind) para **aumentar a qualidade** da interface: acabamento visual, acessibilidade (foco, teclado, ARIA) e consistência entre telas. Hoje esses pontos são feitos à mão, com classes `btn-*`, `field`, `confirm()` e `title` nativo.

**Muda uma decisão do design original:** o antiobjetivo "sem bibliotecas de UI, só o CDK" deixa de valer para o Spartan, por decisão do autor. Material, PrimeNG e afins continuam fora.

## Objetivos

- Trocar as peças de interface feitas à mão por componentes do Spartan, **sem mudar comportamento**: os 105 testes continuam passando (com os ajustes de seletor que forem inevitáveis).
- **Manter a identidade violeta** (decisão do autor): o fundo em degradê violeta continua, e as variáveis de tema do Spartan são mapeadas para violeta.
- Manter a regra "menos texto, mais ícones": o texto de apoio passa do `title` nativo para o **Tooltip** do Spartan, e o `aria-label` continua.

## Não objetivos

- Recursos novos (dashboard, sprints etc.).
- Modo escuro alternável: o app já é escuro (degradê violeta) e continua com um tema só.
- Trocar o drag-drop: o quadro continua com `@angular/cdk/drag-drop`, porque o Spartan não tem Kanban.

## Compatibilidade (verificada)

`@spartan-ng/brain` 1.11.3 aceita `@angular/core`/`cdk`/`forms` `>=21 <23` e `tailwindcss >=4`. O projeto usa Angular 22.3, CDK 22 e Tailwind 4.3. Peer extra: `tw-animate-css` (e `luxon`, que é exigido mesmo sem usar componentes de data).

## Abordagem

Só há um caminho razoável: **gerar os componentes helm com o CLI oficial (`@spartan-ng/cli`)** dentro do projeto e trocar componente por componente. Copiar o código à mão do site faz a mesma coisa com mais chance de erro. Escrever os componentes por cima do `brain` sem os helm seria refazer o que a lib entrega.

## Mapa de troca

| Onde | Hoje | Spartan |
|---|---|---|
| Todos os botões | `btn-primary`, `btn-ghost`, `icon-btn` | Button (`hlmBtn`, variantes `default`/`ghost`/`outline`, `size="icon"`) |
| Campos | `.field` | Input, Textarea, Label |
| Modal de issue | CDK `Dialog` + `IssueDialog` service | Dialog do Spartan (`HlmDialogService`), mantendo a API `IssueDialog.openCreate/openEdit` |
| Excluir projeto/issue | `confirm()` | Alert Dialog (✓ / ✕), com o texto da confirmação no conteúdo |
| Seletor de projeto (header) | CDK Menu | Dropdown Menu |
| Tipo / prioridade / status no modal | botões `choice-group` | Toggle Group (seleção única) |
| Etiquetas `#nome` (card, modal, lista) | `span` com `labelColor` | Badge, mantendo a cor automática via `labelColor` |
| Ícones com texto de apoio | `title` nativo | Tooltip (`hlmTooltip`); `aria-label` continua |
| Cards de projeto e de issue | `div` estilizada | Card |
| Visão em lista | `table` estilizada | Table |
| Busca do header | `input` | Input com ícone |

O que **sai** depois da troca: as classes `.field`, `.btn-*`, `.icon-btn` e `.choice-group` de `src/components.css` e `issue-form.css`.

## Tema violeta

- As variáveis do Spartan (`--background`, `--foreground`, `--primary`, `--card`, `--popover`, `--muted`, `--accent`, `--border`, `--ring`, `--destructive`…) ficam num arquivo **novo**, `src/theme.css`. Ele é importado pelo `styles.css` logo depois do `@import 'tailwindcss'`, junto com o preset do Spartan: o Tailwind 4 só gera `bg-primary` e afins se o tema estiver no mesmo pipeline do arquivo que importa o Tailwind. Por isso o `styles.css` ganha duas linhas de `@import`. Antes disso, as mudanças do autor ainda não commitadas (`styles.css` e `index.html`: fontes e degradê) viram um commit próprio, com o OK dele.
- Paleta: `--primary` = violeta 600; `--ring` = violeta 300; `--background` transparente, para o degradê do `body` continuar aparecendo; `--card` e `--popover` = violeta 50 com texto violeta 950 (como os cards e o modal de hoje); `--destructive` = vermelho 600.
- As fontes continuam as do `index.html` (Inter, JetBrains Mono).

## Decisões do construtor (marcadas como tais)

- **Ícones:** os símbolos que carregam significado continuam Unicode: status ○ ◐ ✓, tipo ◆ 🐞 ▲, prioridade ⇈ = ⇊. Os ícones de **ação** (＋, ✕, 🗑, ✎, ⌕, ▾, ☰ ▦ ≡) passam para Lucide via `@ng-icons/lucide` + `hlm-icon`, que é o conjunto padrão do Spartan e mais nítido que emoji. Se o autor preferir manter tudo Unicode, é só não instalar o `ng-icons`.
- **Onde ficam os helm:** no caminho padrão que o CLI propõe, com os aliases de `tsconfig` que ele cria. Não mover para `shared/`.
- **Testes:** seletores por `aria-label` continuam valendo. O `confirm()` vira um `ConfirmService.ask()` que abre o Alert Dialog. O próprio diálogo é testado clicando ✓ e ✕. As telas que o usam são testadas com um `ConfirmService` falso.
- **Ordem:** tema e Button/Input primeiro (base de tudo); depois Tooltip; depois Dialog + Alert Dialog; Dropdown Menu; Toggle Group + Badge; Card; Table. A cada passo, suíte e build verdes, com commit.
- **MCP do Spartan:** registrar `@spartan-ng/mcp` no `.mcp.json` do projeto, para consultar a API real durante a implementação.

## Deixado para o construtor

Variantes e tamanhos exatos de cada componente, espaçamentos, e se o Card do quadro usa `hlmCard` completo ou só as classes.
