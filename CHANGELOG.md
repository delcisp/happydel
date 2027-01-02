# Changelog

## Sprint das missões (em andamento)
- **Pedidos da Delciane de 02/01/2027 (aguardam aprovação):**
  - A pergunta de cada barco mostra a foto real dele. Há foto da América e da África, tiradas por ela; Europa e Ásia seguem só com o desenho.
  - A foto com os amigos agora é em um banco de pedra, no lugar de uma lixeira. A Del e dois amigos se sentam, e dois ficam em pé atrás.
  - A foto abre em uma janela, com um texto ao lado. O texto é provisório.
  - Botão de pausa no canto, ou Esc, com Retomar e Começar novamente.
- **Missão "A cúpula acendeu" (aguarda aprovação):** a cúpula do Teatro acende na última fala do Marcos, e a Del chama quatro pessoas para o show. Com a quarta, a praça enche, a plateia se anima e a música sobe.
- No fim do monumento, ele pergunta pelos amigos e chama para a foto (02/01/2027).
- **Nova ordem das missões (02/01/2027):** Teatro, cúpula, monumento, amigos, foto e volta para casa. A missão do show saiu, com a dança e as falas do público; o show continua tocando.
- **Missão do monumento (aguarda aprovação):** uma pista em cada lado, duas respostas, e cada acerto acende o barco e traz uma lembrança da noite.
- O monumento fica transparente quando a Del passa por trás dele.
- **Missão da foto (aprovada em 02/01/2027):** os amigos convidam a Del na mesa do Manauara House, alguém da praça tira a foto deles na frente do monumento, e ela abre na tela. A imagem ainda é de exemplo.
- **Missão do show (aprovada em 29/12/2026):** no meio do público, a Del dança com esquerda e direita no ritmo do Corta-Jaca, e a cada sequência alguém conta algo sobre a música no Largo.
- **Uma história só, do Teatro ao show (falas aprovadas em 29/12/2026):** o Marcos conta como a música nasceu dentro do Teatro, e o público, como ela foi parar na praça. O fim de cada missão chama a próxima.
- Quando o Marcos manda ouvir a música da praça, o show sobe e o violino abaixa, até a Del sair de perto do Teatro.
- Quem está no Largo não para mais enquanto a tela escurece para o final.
- **Final com o carro (aprovado em 29/12/2026):** com as missões feitas, a Del volta para a Rua 10 de Julho, entra no carro e conversa com o motorista. O Largo aparece aceso, e o jogo volta para a tela inicial. Dá para jogar de novo sem recarregar a página.
- **Missão do Teatro (aprovada em 29/12/2026):** olhar pelo telescópio e ouvir o Marcos, que agora conta a história do Teatro. Uma dica no alto da tela diz o próximo passo.
- Laterais do Teatro refeitas pelas fotos da Delciane, com quinas brancas, balcões e pórticos, e Manauara House nas cores reais (aprovadas em 29/12/2026).
- Correção: no celular, o direcional não fica mais preso quando o aparelho tira o dedo sem avisar (BUG-35).
- Correções: no celular, a conversa não para mais de aceitar toques (BUG-36), e uma pinça não amplia a página (BUG-37).
- Com internet ruim, a página mostra "Carregando..." e oferece "Tentar de novo" em vez de ficar azul. No iPad com a tela dividida dá para jogar em pé. Outros detalhes em `docs/bugs.md` (BUG-38 a BUG-42).
- Correções: a câmera mostra a cúpula inteira para quem chega ao Marcos por baixo, o toque no aviso de virar o celular não passa a fala, e o telescópio só conta depois de abrir inteiro.

## Etapa 9: publicação (em andamento, nada no ar)
- Revisão jurídica final em `docs/juridico.md`.
- Licenças do Phaser e do eventemitter3 em `public/licencas.txt`, com link no aviso de privacidade, que agora fala do postal e do e-mail.
- Ícone da aba, com o rosto do sprite aprovado da Del, e descrição para o link compartilhado.
- Regras de segurança em `public/_headers` e passo a passo em `docs/deploy.md`.

## Etapa 8: qualidade (aprovada em 28/12/2026)
- Dá para jogar no celular deitado, com direcional e botões E, postal e som.
- Saiu o aviso "Etapa 7"; as teclas de andar aparecem só até os primeiros passos.
- A árvore que esconde a Del inteira fica meio transparente, e a faixa atrás do palco ficou fechada.
- Correções: abertura que parava sem placa de vídeo, letras ilegíveis nesse mesmo caso, caixa do violino sem colisão e tecla E escolhendo o Wesley (BUG-02, BUG-12 e BUG-29 a BUG-32).
- No celular, cada toque confere se o som está ligado, e o iPhone toca até no modo silencioso (BUG-34).
- O violinista toca no ritmo do Minueto: o arco vira a cada tempo do compasso.
- Testado também no Firefox e no WebKitGTK.

## Etapa 7: sons com direção, carro e passos (aprovada em 26/12/2026)
- Palco, violino e churrasqueira vêm do lado em que estão, e o show cresce ao longo do caminho até o palco.
- O carro da abertura tem som: motor na rua e por dentro, porta e partida.
- Passos da Del: tênis em piso frio, escolhido pela Delciane em 26/12/2026.
- O público e a banda se mexem no compasso do Corta-Jaca.
- Na janela do carro, a praça se ouve mais, e a Del de costas saiu: aparece só a vista.
- Com o telescópio aberto, o violino toca ao fundo.
- Sons curtos ao abrir uma conversa e ao tirar o postal.
- Correções: a tecla M não corta mais o som de uma vez, um limitador segura os picos junto ao palco e o violinista para o arco na pausa da música.

## Etapa 7: sons (aprovada em 26/12/2026)
- "Corta-Jaca" em gravação de 1912 no palco: baixo e abafado de longe, inteiro de perto. Sem voz por enquanto.
- Rua ao fundo, bem baixa, na praça toda; churrasqueira na barraca, só de perto.
- Violino (Minueto de Boccherini) ao fundo em todo o Teatro e mais forte perto do violinista.
- Na abertura, os mesmos sons: abafados no carro e mais abertos na janela.
- A tecla M desliga e liga o som, com aviso no canto e uma linha nova no painel de controles.
- Créditos dos sons na página de privacidade.

## Etapa 7: barracas nas laterais (aprovada em 24/12/2026)
- As sete barracas saíram de dentro do Largo: quatro na Rua José Clemente e três na beira da Rua 10 de Julho, com a frente virada para ele.
- Barracas e quem vende desenhados de lado, com as mesmas cores e produtos. Saiu o fio de lâmpadas entre as barracas.

## Etapa 7: novidades (aprovada em 24/12/2026)
- Câmera mais perto na frente do Teatro, que ainda aparece inteiro.
- Telescópio no Largo: a tecla E abre a vista da frente do Teatro.
- Violinista na rua em frente ao Teatro, com três pessoas assistindo. Ainda sem som.
- Postal da noite: a tecla P salva a cena como imagem no aparelho de quem joga.
- Cinco barracas novas: tacacá, churrasquinho, kikão, doce de cupuaçu e pipoca. Os donos das sete barracas chamam quem passa.
- Luzinhas em 14 árvores.

## Etapa 7: cenário (aprovada em 24/12/2026)
- Luz: estátua do monumento acesa, fachada do Teatro mais clara com a luz subindo pelas colunas, torre da igreja iluminada e relógio azul.
- Postes misturados: sete curvos com lanterna na Rua José Clemente e seis altos de luz branca do lado da igreja.
- Seis mesas de madeira na calçada, no Tambaqui de Boa, no bar verde e no Manauara House.
- Jardim do Teatro com estátuas em pedestais e plantas pontudas.
- 41 pessoas sentadas, nas mesas dos bares e nos bancos da praça. Tudo a pedido da Delciane em 24/12/2026.

## Etapa 6: abertura (aprovada em 24/12/2026)
- Cena animada no mapa: o carro chega à Paróquia, as duas falas, a Del desce, o carro vai embora e ela anda até o Largo.
- Carro prata sem marca, retratos do motorista e da Del e caixa de fala sem escolhas.
- A conversa acontece em uma cena ilustrada, com a imagem escolhida pela Delciane em 24/12/2026; vira 2D quando a Del desce.
- Depois do "É aqui?", a Del olha pela janela: Teatro, Largo aceso e gente, a pedido da Delciane. Ainda sem som.
- Refeita em 24/12/2026, a pedido da Delciane: vista da janela de lado, com o Teatro de quina; começo com o carro andando; cortes diretos e dissoluções; caminhada curta; a câmera mostra o Largo antes de liberar o controle.
- O olhar pela janela começa no Teatro e termina no Largo, e a Del da janela aparece de costas, sem o rosto, a pedido da Delciane em 24/12/2026.
- `del_inicio` passou para a beira do calçamento em ondas.
- Mais gente na rua e no Largo, a pedido da Delciane em 24/12/2026: de 34 para 77 figurantes, com sete duplas tirando foto uma da outra, seis visuais novos e gente andando também para cima e para baixo.

## Banda no palco (aprovada em 24/12/2026)
- Os quatro da Casa de Abelha tocando no palco: vocalista, baterista, guitarra e baixo, no compasso do público. Visual aprovado pela Delciane em 24/12/2026.
- Palco no começo da calçada da Rua José Clemente, de frente para o Largo, com o público de costas para quem joga, a pedido da Delciane.

## Tela inicial (aprovada em 24/12/2026)
- Tela inicial nova, a pedido da Delciane em 24/12/2026: o Largo à noite com o Teatro ao fundo, a Del de frente, letreiro em duas cores e as frases dela.
- Jogar por clique ou Enter, e painel de controles por clique ou tecla C.

## Etapa 5: personagens e conversas (aprovada em 24/12/2026)
- Oito personagens que conversam, com o visual aprovado pela Delciane em 24/12/2026.
- Conversas com a tecla E, caixa com retrato e as duas respostas da Del na Caipirinha da Momo. "Oi!" automático na mesa dos amigos.
- Barracas divididas em fundo e balcão, para as vendedoras ficarem dentro delas.
- Público dançando em frente ao palco, clientes, gente conversando e quatro pedestres andando: 14 desenhos de figurantes, sem nome e sem conversa.

## Etapa 4: mapa (aprovada em 24/12/2026)
- Planta do Largo com medidas do OpenStreetMap, aprovada em 23/12/2026.
- Arte do mapa inteiro: Teatro, Paróquia, Tambaqui de Boa, Manauara House, casarões, praça das ondas, monumento, palco e barracas.
- Colisão com prédios, muros e objetos; copas e toldos cobrem a Del quando ela passa atrás.
- Casas, bares e Paróquia dos lados esquerdo e direito virados para o Largo, e quatro árvores a menos, a pedido da Delciane.
- Rua Costa Azevedo com casas e três bares, sem área verde, a pedido da Delciane.
- Correções pedidas pela Delciane em 24/12/2026: Teatro e monumento refeitos pelas fotos dela, e casas e bares da Rua Costa Azevedo de frente para o Largo, vistos por trás.
- Bancos virados para dentro do Largo, a pedido da Delciane.
- A câmera se afasta em frente ao Teatro e ao monumento, para mostrá-los inteiros.
- Noite com poças de luz pintadas nas imagens. A pedido da Delciane, 16 postes a mais e refletores no monumento, no Teatro e na Paróquia. A Del muda de cor conforme a luz do lugar.

## Jurídico e conformidade (24/12/2026)
- Agente `legal-reviewer`. Pela decisão da Delciane, passa a rodar só na última fase (Etapa 9).
- Primeira revisão do projeto, em `docs/juridico.md`.
- Aviso de privacidade e créditos do mapa em uma página própria, aberta pela tela de título (clique ou tecla P).
- Falas provisórias para Beatriz Lorena, Isabele e Wesley. Barracas renomeadas: Caipirinha da Boa e Caipirinha da Momo.
- Banda do palco renomeada para Casa de Abelha, nome fictício.

## Etapa 3: personagem (aprovada em 23/12/2026)
- Del em quatro direções, com repouso e caminhada, a partir da frente aprovada.
- Movimento com setas e WASD a 80 px/s, sombra e câmera, no lugar do marcador de teste.
- Corrigido: movimento mais lento abaixo de 15 quadros por segundo (BUG-03).

## Etapa 2: configuração técnica (aprovada em 23/12/2026)
- Documentação permanente e definição dos oito agentes.
- Base com Phaser 4, TypeScript e Vite: cinco cenas, zoom nítido e aviso de erro de carregamento.
- Tela técnica de teste: título, grade, marcador neutro com setas e WASD, câmera.
- Fonte de pixels própria, com acentos, e molduras da interface.
- Configuração de publicação preparada, sem publicar. Feita para o Render e trocada para o Cloudflare em 23/12/2026, a pedido da Delciane.
- Testes automáticos do código e do jogo no navegador.
- Corrigidos: zoom menor que o possível em telas com escala de 175% (BUG-01) e tecla presa com Command no macOS (BUG-04).
