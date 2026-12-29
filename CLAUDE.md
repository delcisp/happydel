# HappyDel: regras para agentes

RPG 2D top-down em pixel art, no Largo de São Sebastião (Manaus), sempre à noite. Delciane decide a parte criativa.
Leia antes de trabalhar: `PROJECT_CONTEXT.md` (estado e decisões), `GAME_DESIGN.md` (narrativa aprovada), `ARCHITECTURE.md` (código).

## Regras inegociáveis
1. Trabalhe só na etapa aprovada (ver `PROJECT_CONTEXT.md`). Não avance sem aprovação explícita da Delciane.
2. Commits só em branch de trabalho, com PR para a `main` (autorizado em 23/12/2026). O merge é sempre da Delciane, e aprovar o PR de uma etapa aprova a etapa.
3. Não invente memórias, falas, nomes, personagens, repertório ou geografia. O que falta fica como pendência.
4. Preserve as falas letra por letra, inclusive a grafia.
5. Não altere o visual aprovado da Del (`03_personagem_del/del_character_sheet_aprovado.png` no pacote de referências).
6. Casa Luppi não aparece no jogo. São sete barracas, aprovadas pela Delciane em 24/12/2026: as duas Caipirinhas, tacacá, churrasquinho, kikão, doce de cupuaçu e pipoca. Nenhuma outra sem aprovação dela. Todas nas laterais, viradas para o Largo, nunca dentro dele.
7. Del não compra, não bebe e não entra no Teatro Amazonas.
8. Não misture HappyMandy ou outros projetos. As referências do HappyMandy foram excluídas e não podem ser usadas.
9. Nada de arte final antes da aprovação visual.
10. Não declare algo pronto sem executar e testar.

## Trabalho em equipe
- Cada agente só altera as pastas listadas na sua definição em `.claude/agents/`.
- Precisa mudar arquivo de outro agente? Relate ao Project Lead, não edite.
- Quem testa não é quem escreveu o código.
- Antes do merge, os PRs passam juntos pela homologação, com o time de `docs/homologacao.md` (pedido da Delciane em 29/12/2026).
- O `legal-reviewer` roda só na última fase (Etapa 9), antes de publicar, por decisão da Delciane em 23/12/2026. O que ele achar vai para ela.
- Decisões técnicas vão para `ARCHITECTURE.md`; mudanças, para `CHANGELOG.md` (o Project Lead consolida).

## Comandos
`npm install` · `npm run dev` · `npm run typecheck` · `npm test` · `npm run test:e2e` · `npm run build` · `npm run preview` · `npm run homologacao`

## Código
TypeScript estrito, sem `any`. Valores ajustáveis em `src/config`. Conteúdo em `src/data`, lógica em `src/systems`. Sem abstração que não tenha uso hoje. Identificadores em inglês; textos do jogo e documentação em português.
