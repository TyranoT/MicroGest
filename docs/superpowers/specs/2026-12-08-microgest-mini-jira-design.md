# MicroGest: mini Jira de estudo (design)

Data: 08/12/2026 · Status: rascunho para aprovação

## Intenção e porquê

O MicroGest é um **mini Jira pessoal**, feito **para estudar frontend Angular**. Tem um único usuário (o próprio autor) e não tem servidor. O valor está no que se aprende construindo, não em substituir o Jira de verdade. Por isso, cada recurso entra pelo que ensina de Angular moderno: componentes standalone, rotas, signals, formulários reativos, Angular CDK (drag-drop, dialog), pipes e diretivas.

## Objetivos

- Gerenciar **projetos** e **issues** num **quadro Kanban** com arrastar e soltar.
- Ver e editar issues num **modal central**.
- Ter uma visão em **lista** das issues do projeto.
- Guardar tudo no navegador (**localStorage**). Os dados continuam lá depois de recarregar a página.
- Interface com **pouco texto e mais ícones/símbolos**. Regra do autor para todos os projetos: status, tipo e prioridade aparecem como ícone, cor ou número; o texto completo fica em `title`/tooltip e `aria-label`.

## Não objetivos (fora desta versão)

- Backend, API, banco de dados, autenticação, multiusuário, permissões, responsável por issue, notificações.
- **Sprints**: o autor escolheu só Kanban.
- Comentários, histórico de mudanças, anexos, campos customizados, colunas configuráveis, filtro avançado tipo JQL.

## Antiobjetivos

- Virar um clone completo do Jira. Se um recurso não ensina nada novo, ele fica de fora.
- Esconder o Angular atrás de bibliotecas. Não usar NgRx nem bibliotecas de UI prontas (Material, PrimeNG etc.). O CDK é permitido, por ser primitivo e oficial. Exceção posterior: o Spartan UI foi adotado depois, por decisão do autor (ver [design do Spartan](2026-12-08-microgest-spartan-design.md)).
- Telas cheias de texto.

## Restrições

- Stack que já existe: **Angular 22** (standalone, zoneless/signals), **Tailwind 4**, `@angular/ssr`, testes com **Vitest**.
- Fontes e ícones já carregados no `index.html`: Inter, JetBrains Mono, **Material Symbols Outlined**. Os ícones devem vir do Material Symbols ou de símbolos Unicode.
- Visual atual: fundo em degradê violeta (`from-violet-700 to-violet-900`), texto branco, destaque `violet-300`. Manter.
- O localStorage não existe no servidor (SSR/prerender). Ver "Decisões do construtor".

## Abordagens consideradas

(Etiquetas: o autor escolheu **texto livre com cor automática** em vez de texto livre de uma cor só ou etiquetas gerenciadas por projeto. Ver "Recursos".)


| # | Abordagem | Prós | Contras |
|---|-----------|------|---------|
| 1 | **Services com signals + localStorage** (Angular puro + CDK) | Angular atual, sem dependências novas, pouco código | O padrão é organizado à mão |
| 2 | NgRx SignalStore + localStorage | Biblioteca de mercado, estrutura imposta | Mais uma coisa para aprender junto, cerimônia num app pequeno |
| 3 | Services com RxJS (BehaviorSubject) + IndexedDB | Aprofunda RxJS e storage assíncrono | Estilo que o Angular está deixando de lado, mais atrito com SSR |

**Escolhida: 1**, pelo autor. Ensina o núcleo atual do Angular sem intermediários. O repositório de storage separado permite migrar para a 2 mais tarde, como um exercício à parte.

## O que o autor decidiu

### Layout: trilho de ícones + barra superior (opção A)

```
┌──┬──────────────────────────────────────────────┐
│▢ │ ● MG ▾   [⌕        ]                     ＋  │  ← barra superior
│☰ ├──────────────────────────────────────────────┤
│▦ │ ○ 3        │ ◐ 1        │ ✓ 2               │
│≡ │ ┌────────┐ │ ┌────────┐ │ ┌────────┐        │
│  │ │título  │ │ │título  │ │ │título  │        │  ← quadro Kanban
│  │ │◆ MG-4 ▲│ │ │◆ MG-2 ▲│ │ │◆ MG-1 ▼│        │
│⚙ │ └────────┘ │ └────────┘ │ └────────┘        │
└──┴──────────────────────────────────────────────┘
```

- **Trilho** (o `app-sidebar` atual): logo; ☰ projetos; ▦ quadro; ≡ lista. O ⚙ fica para depois, ver "Decisões do construtor". Cada ícone tem `title` e `aria-label`. O ícone ativo fica destacado.
- **Barra superior** (o `app-header` atual): seletor do projeto atual (cor + chave + ▾), busca ⌕ (filtra o quadro/lista do projeto atual por título ou chave) e ＋ para nova issue. Os links "Dashboard / Servers / Monitoring" saem.

### Quadro Kanban

- Três colunas **fixas**: ○ a fazer, ◐ fazendo, ✓ feito. O cabeçalho de cada coluna mostra o ícone e a contagem.
- Arrastar um card **entre colunas** muda o status. Arrastar **dentro da coluna** muda a ordem, e a ordem é salva.
- Card: título, ícone do tipo, chave (`MG-4`), seta de prioridade colorida e etiquetas (opcional, só se couber).

### Issue: modal central

- Clicar num card (ou numa linha da lista) abre o **modal central** com o fundo escurecido. Feito com `@angular/cdk/dialog`.
- O mesmo modal serve para **criar** (＋) e **editar**. Formulário reativo.
- Campos: título (obrigatório), descrição (texto simples), tipo, prioridade, status, etiquetas.
- Excluir issue: dentro do modal, com confirmação.

### Recursos

| Recurso | Fase |
|---|---|
| Projetos: criar, editar, excluir; nome, chave (2 a 5 letras maiúsculas, única, fixa depois de criada), cor | Núcleo |
| Issues: chave sequencial por projeto (`MG-1`, `MG-2`…), título, descrição, tipo, prioridade, status, etiquetas, ordem, datas de criação/atualização | Núcleo |
| Quadro Kanban com drag-drop | Núcleo |
| Modal de issue (criar/editar/excluir) | Núcleo |
| Lista (≡) das issues do projeto, com ordenação por coluna | Núcleo |
| Busca no projeto atual | Núcleo |
| Dashboard ◔ com números (`12/30`, `40%`) | Depois |
| Busca global Ctrl+K | Depois |

Etiquetas (decisão do autor: **texto livre com cor automática**):
- Na issue, `labels: string[]`. Valores normalizados: minúsculas, sem espaços nas pontas, sem repetidos. Exibidas como `#nome`.
- No modal, um input de chips: Enter adiciona, ✕ remove. Dá para sugerir as etiquetas já usadas no projeto (opcional).
- Cor calculada por uma função pura (hash do nome → uma cor de uma paleta fixa), exposta como pipe. A mesma etiqueta tem sempre a mesma cor.
- Não existe entidade nem tela para gerenciar etiquetas. Migrar para etiquetas gerenciadas (com cor escolhida) fica para depois.

Ícones:
- Tipos: ◆ tarefa, 🐞 bug, ▲ história.
- Prioridades: ⇈ alta (vermelho), = média (âmbar), ⇊ baixa (verde).

### Estado e dados: signals + localStorage

- `ProjectService` e `IssueService` (`providedIn: 'root'`) guardam o estado em `signal`s, expõem leituras como `computed` (issues por coluna, contagens, issue por chave) e métodos de escrita (`create`, `update`, `move`, `remove`).
- O acesso ao storage fica num **repositório** separado (interface + implementação com localStorage), injetado nos services. A troca futura (IndexedDB, API) não mexe nos services.
- Salvamento: um `effect` grava no repositório sempre que o estado muda.
- Excluir um projeto exclui as issues dele, com confirmação.

## Decisões do construtor (marcadas como tais)

- **SSR/prerender:** o `app.routes.server.ts` hoje faz `Prerender` em `**`. Com dados no localStorage, o HTML pré-renderizado sairia vazio e causaria erro de hidratação. **Decisão:** mudar para `RenderMode.Client` e manter a infraestrutura de SSR. O repositório ainda checa `isPlatformBrowser` por segurança.
- **Rotas** (sugestão): `/projects` (lista de projetos), `/p/:key/board`, `/p/:key/list`. `/` redireciona para o último projeto aberto ou para `/projects`. O modal pode ser aberto por `?issue=MG-4` para permitir link direto (opcional).
- **Primeiro uso:** sem nenhum projeto, mostrar um estado vazio com um ＋ grande para criar o primeiro.
- **Versão do formato salvo:** guardar `{ version: 1, projects, issues }` numa chave só (`microgest:v1`), para permitir migrar no futuro.
- **Chave do projeto é fixa** depois de criado (dá para editar nome e cor, mas não a chave). Assim rotas e links `MG-4` nunca quebram. Mesmo assim, a issue guarda `projectId` + `number`, e a chave é montada a partir dos dois.
- **Busca e drag-drop:** com a busca ativa, o arrastar fica desligado. Reordenar no meio de cards escondidos não faz sentido.
- **⚙ fora desta versão:** o trilho não mostra o ⚙ por enquanto. Exportar/importar JSON ou limpar dados são candidatos para depois.
- **Estrutura de pastas:** seguir o que já existe (`features/`, `layouts/`) e adicionar `core/` (models, repositório, services) e `shared/` (componentes de ícone, pipes).
- **Testes:** Vitest nos services e no repositório (lógica de mover, gerar chave, persistir). Componentes, só o essencial.

## Deixado para o construtor

Detalhes visuais finos (espaçamentos, sombras, animação do drag), nomes de componentes e arquivos, escolha entre ícone do Material Symbols ou Unicode em cada caso, e a forma exata do componente de seletor de projeto.
