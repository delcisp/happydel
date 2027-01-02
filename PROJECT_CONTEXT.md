# Contexto do projeto

## Estado
- Etapa 1 (planejamento): aprovada em 23/12/2026.
- Etapa 2 (configuração técnica): aprovada em 23/12/2026.
- Etapa 3 (personagem): aprovada em 23/12/2026, com o merge do PR 3. Os retratos da Del para os diálogos ficam para a Etapa 5.
- Etapa 4 (mapa): aprovada em 24/12/2026, com o merge do PR 7. Planta em blocos aprovada em 23/12/2026, com o merge do PR 5. Estilo da arte aprovado por ela no mesmo dia, com o pedido de mais luzes.
- Etapa 5 (personagens e conversas): aprovada em 24/12/2026, com o merge do PR 8. Tela inicial e banda no palco aprovadas no mesmo dia, com o merge dos PRs 9 e 10. As falas provisórias ficam como estão por enquanto.
- Etapa 6 (abertura): aprovada pela Delciane em 24/12/2026, sem som por enquanto. Inclui mais gente na rua e no Largo, com duplas tirando foto uma da outra.
- Etapa 7 (ambientação): aprovada em 26/12/2026, com o merge do PR 17. Cenário, novidades e barracas aprovados em 24/12/2026, com o merge dos PRs 12, 13 e 14; sons, em 26/12/2026, com o merge do PR 15. Sons em `docs/sistemas/audio.md`.
- Etapa 8 (qualidade): aprovada em 28/12/2026, com o merge do PR 18. Inclui jogar no celular, com botões na tela (decisão da Delciane em 27/12/2026).
- Etapa 9 (publicação): em andamento. Revisão jurídica final feita; nada foi publicado.

## Decisões aprovadas na Etapa 1
| Tema | Decisão |
| --- | --- |
| Motor | Phaser 4, no lugar do Phaser 3 |
| Áudio | Som do próprio Phaser, sem Howler.js |
| Banco de dados | Nenhum |
| Hospedagem | Cloudflare, site estático (Etapa 9). Trocado do Render pela Delciane em 23/12/2026 |
| Escala | Tiles de 16 px, tela de 480 × 270, Del com 46 px de altura (escolha da Delciane em 23/12/2026), quadro de 32 × 56 para todos os personagens, portas com cerca de 4 tiles de altura |
| Mapa | Teatro no topo, Paróquia à direita, Manauara House à esquerda, Galeria do Largo embaixo |
| Fachadas laterais | As três fileiras, com a Paróquia, viradas para o Largo (pedidos da Delciane em 23 e 24/12/2026). A de baixo, na Rua Costa Azevedo, aparece por trás: telhados, toldos e portas acesas do lado da praça |
| Tambaqui de Boa | Restaurante no lugar da casa branca e azul, com o NPC Luiz Felipe |
| Palco | Na calçada da Rua José Clemente, ao lado do Teatro Amazonas, com a banda de frente e o público de costas para o Largo (24/12/2026) |
| Música do palco | "Corta-Jaca", de Chiquinha Gonzaga, em domínio público (escolha da Delciane em 23/12/2026). Instrumental de longe; quando a Del se aproxima, o vocalista canta (24/12/2026). Falta confirmar se a letra também está livre: ver `docs/juridico.md`. A gravação também precisa ser livre: versão nova para o jogo ou gravação antiga já liberada |
| Banda do palco | Casa de Abelha, com quatro integrantes: vocalista, baterista, guitarra e baixo, todos negros (24/12/2026), nome fictício escolhido pela Delciane em 23/12/2026, no lugar do nome de uma banda real |
| Sons escolhidos | Palco: gravação de 1912 do Corta-Jaca, instrumental por enquanto. Praça: rua no Brasil, mais baixa que todos os outros sons. Churrasqueira: bem baixa. Violinista: Minueto de Boccherini, ao fundo em todo o Teatro e mais forte perto dele (24/12/2026) |
| Melhorias de som | Aprovadas em 26/12/2026, para entrar ainda na Etapa 7: som com direção, carro da abertura e passos da Del com outro barulho (tênis em piso frio, escolha dela). Também: dança no compasso da música, mais praça na janela do carro (só a vista, sem a Del de costas), violino no telescópio, duas notinhas ao abrir conversa e botão de câmera no postal. Palmas no fim da música: não foram pedidas |
| Som do palco | Baixo e abafado de longe, inteiro de perto (aprovado em 23/12/2026, para a Etapa 7) |
| Conversas | Tecla E perto do NPC; caixa com ícone, nome, fala e escolhas da Del (23/12/2026, Etapa 5). Detalhes em `GAME_DESIGN.md` |
| Tela inicial | Quase igual à tela do HappyMandy, jogo que era da própria Delciane, com o Teatro ao fundo e "Uma noite no centro de Manaus" (pedido dela em 24/12/2026). Exceção à regra 8 só para esta tela; textos em `GAME_DESIGN.md` |
| Ideias da pesquisa de jogos | Aprovadas: 1 a 5 (23/12/2026). A 5, luz em duas camadas, só se não pesar |
| Cenário da Etapa 7 | Luz do monumento, do Teatro e da igreja, postes misturados, mesas perto dos bares, jardim do Teatro e mais gente andando e sentada (24/12/2026). Plano em `docs/etapa-7.md` |
| Novidades da Etapa 7 | Telescópio no Largo apontado para o Teatro: E abre uma vista bonita da frente dele. Violinista na rua em frente ao Teatro, com dois ou três assistindo. Postal da noite (ideia 11). Donos das barracas chamam para comprar, em balão rápido ou texto discreto (ideia 12). Cinco barracas novas, sem nome próprio: tacacá, churrasquinho, kikão, doce de cupuaçu e pipoca, com falas aprovadas (24/12/2026). Luzinhas nas árvores: aprovadas pelo "o resto aqui aprovado" dela, e fáceis de tirar (`LUZINHAS`) |
| Barracas | Caipirinha da Boa e Caipirinha da Momo (nomes de 23/12/2026). As duas lado a lado na Rua José Clemente, quase em frente ao Manauara House, um pouco mais para trás. Desde 24/12/2026, nenhuma das sete fica dentro do Largo: todas nas laterais, com a frente virada para ele |
| GitHub | Repositório público `happydel` (escolha da Delciane); fotos e referências nunca são enviadas, um PR por entrega; a Delciane revisa e faz o merge |
| Autorizações | A Delciane confirmou em 23/12/2026 que as pessoas retratadas autorizaram. Foto de pessoa nunca vai para o repositório |
| Nomes dos lugares | Restaurantes e bares com nomes fictícios, só parecidos com os originais. O Teatro Amazonas, lugar público, mantém o nome (23/12/2026) |
| Privacidade | Página `public/privacidade.html`, aberta pela tela de título (23/12/2026) |
| Casa Luppi | Fora do jogo, confirmado em 23/12/2026. Não perguntar de novo; se uma referência mostrar a fachada, ela não é desenhada |
| Equipe | Subagentes reais, no máximo quatro ao mesmo tempo |

## Pendências da Delciane
**Jurídico:** pontos e conferência antes de publicar em `docs/juridico.md`.
**Arte do mapa, a conferir:** remate e placas do monumento; desenho da cúpula do Teatro, do relógio e dos sinos da Paróquia; quiosques verdes; fotos próprias do Largo, para deixar parecido; letreiros de comércios reais; dúvidas da planta em `docs/planta.md`. Medidas do Largo: resolvidas com o OpenStreetMap.
**Antes da Etapa 5:** fala exata do Luiz Felipe; falas originais de Beatriz Lorena, Isabele e Wesley (hoje provisórias); fala da Caipirinha da Boa; grafia das falas.
**Antes de publicar:** e-mail do aviso de privacidade, itens tirados de capturas do Google e classificação indicativa (`docs/juridico.md`); conta no Cloudflare (`docs/deploy.md`).

## Para o próximo ciclo
A Delciane pediu em 23/12/2026 para rever estas ideias só depois de encerrar o ciclo atual (Etapa 9). Não implementar antes; reapresentar a ela.
6 sons gravados no próprio Largo · 7 fala nova ao voltar a conversar · 8 detalhes que só quem viveu reconhece · 9 acenar para figurantes · 13 dedicatória

As ideias 10 (virou o telescópio), 11 e 12 entraram na Etapa 7, a pedido dela em 24/12/2026.

Também para o próximo ciclo: escolhas da Del nas conversas com os outros personagens.

## Sprint das quatro missões
Pedida pela Delciane em 29/12/2026. Um PR por etapa, e o merge aprova a etapa: 1 base e missão do Teatro (aprovada em 29/12/2026) · 2 final com o carro (aprovada em 29/12/2026) · 3 show (aprovada em 29/12/2026 e cancelada por ela em 02/01/2027; o show continua tocando) · 4 foto com os amigos (aprovada em 02/01/2027; a foto real chegou em 02/01/2027 e está fora do repositório, à espera de onde guardá-la) · 5 monumento (falas aprovadas em 02/01/2027) · missão 2, entre o Teatro e o monumento: "A cúpula acendeu", falas aprovadas em 02/01/2027 · 6 bois (inspirados, sem os nomes reais; a confirmar se continuam) · 7 revisão jurídica e teste geral. Detalhes em `GAME_DESIGN.md`, seção Missões.

## Etapas
1 Planejamento · 2 Configuração · 3 Personagem · 4 Mapa · 5 NPCs e interações · 6 Cinemática · 7 Ambientação · 8 Qualidade · 9 Publicação
