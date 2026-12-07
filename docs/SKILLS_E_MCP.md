# Skills e MCP no IARA EDU

Registro da pesquisa feita no GitHub e do que foi efetivamente adotado na versão 3
do IARA EDU. A ideia é que qualquer pessoa do projeto consiga reproduzir o ambiente
e entender por que cada peça existe.

## O que foi pesquisado

| Fonte | O que oferece | O que usamos |
| --- | --- | --- |
| [anthropics/skills](https://github.com/anthropics/skills) | Coleção oficial de skills (frontend-design, webapp-testing, algorithmic-art, etc.) | Padrões de hierarquia visual, tipografia e teste de interface real, destilados na skill do projeto |
| [microsoft/playwright-mcp](https://github.com/microsoft/playwright-mcp) | MCP para controlar um navegador real (clique, teclado, console, rede) | Servidor MCP `playwright` para validar a Central de Estudos de verdade |
| [upstash/context7](https://github.com/upstash/context7) | MCP com documentação atualizada de bibliotecas | Servidor MCP `context7` (remoto, sem chave) |
| [modelcontextprotocol/servers](https://github.com/modelcontextprotocol/servers) | Servidores de referência do MCP | `sequential-thinking` para planejar mudanças maiores |
| [punkpeye/awesome-mcp-servers](https://github.com/punkpeye/awesome-mcp-servers) | Catálogo de servidores MCP (seções Education, Knowledge, Memory) | Levantamento de boas ideias: banco de conteúdo curado, explicações e progresso por matéria |

Nenhum código de terceiros foi copiado. As licenças desses repositórios são
respeitadas: usamos apenas as ideias e os servidores como ferramentas de
desenvolvimento.

## MCPs configurados

Arquivo: `opencode.json` (servidores direto em `mcp`, formato aceito pelo OpenCode 1.19+;
o antigo `mcp.servers` é ignorado e o `opencode mcp list` mostrava "No MCP servers configured").

```json
{
  "mcp": {
    "context7": { "type": "remote", "url": "https://mcp.context7.com/mcp", "oauth": false, "enabled": true },
    "playwright": { "type": "local", "command": ["npx", "-y", "@playwright/mcp@latest"], "enabled": true },
    "sequential-thinking": { "type": "local", "command": ["npx", "-y", "@modelcontextprotocol/server-sequential-thinking"], "enabled": true }
  }
}
```

- **context7** — consulta de documentação atualizada (React, Vite, Tailwind, three.js).
  Funciona sem chave; se você tiver uma, use `CONTEXT7_API_KEY` como variável de ambiente.
- **playwright** — abre o app num navegador controlado para testar o fluxo de estudo,
  teclado, áudio e leitura fácil. Requer `npx` (Node instalado).
- **sequential-thinking** — apoio para decompor tarefas grandes em etapas verificáveis.

Verificar conexão: `opencode mcp list`. Em caso de `needs authentication`, abra o
OpenCode, rode `/mcps` e autentique o servidor.

## Skills do projeto

As skills ficam em `.opencode/skills/<nome>/SKILL.md` e são carregadas sob demanda.
A nova é:

- **`iara-learning-experience`** — regras da camada de aprendizagem: banco único de
  questões, filtro por série (`poolForLevel`), formato `{ cat, q, opts, a, explica }`,
  recompensas via `awardReward`, áudio/teclado/leitura fácil, boas práticas de quiz e
  checklist de teste.

Ela complementa as skills já existentes (`iara-game-director`,
`educational-adventure-engine`, `gamification-platform`, etc.) sem sobrepor: o motor
3D continua nas skills de mundo; a experiência de estudo/web fica nesta.

## O que mudou no produto (v3)

1. **Central de Estudos** (`/Study`): desafio do dia determinístico, treino por matéria,
   tamanho de sessão (5/10/15), áudio, atalhos `1–4`/`Enter`, dica após cada resposta,
   revisão dos erros e progresso por matéria salvo no aparelho.
2. **Leitura fácil** global: aumenta fonte, espaçamento e contraste; persiste no
   aparelho; acessível no menu desktop e no menu mobile.
3. **Quizzes existentes** (`PlayActivity`, `ChallengeModal`): botão "Ouvir", atalhos de
   teclado, resposta correta visível ao errar e dica de estudo.
4. **Atalhos na home do aluno**: destaque para a Central de Estudos no mapa e no tour.
5. **Acessibilidade**: respeito a `prefers-reduced-motion`, `aria-live` no feedback,
   alvos de toque maiores.

## Como validar

```bash
npm run build
npm run preview
```

No navegador, abra `/Study` e confira:

- Desafio do dia inicia e as teclas `1–4` respondem, `Enter` avança;
- resposta errada mostra a alternativa correta e a dica;
- "Leitura automática" e "Leitura fácil" continuam ativas após recarregar;
- ao finalizar, XP/milhos são creditados uma única vez e a revisão aparece.

Com o Playwright MCP conectado, o mesmo roteiro pode ser automatizado e os erros de
console conferidos.

## Como contribuir

1. Conteúdo novo → `src/game/worldContent.js` (sempre com `explica` quando possível).
2. UI nova de estudo → reutilize `src/lib/study.js` e `src/lib/speech.js`.
3. Antes de abrir PR: `npm run build` e o roteiro acima.
4. Mudou a experiência? Atualize esta doc e a skill `iara-learning-experience`.
