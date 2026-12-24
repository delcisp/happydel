# Jurídico e conformidade

**Última revisão:** 24/12/2026, commit `26cf53e` (`main`). Primeira revisão, do projeto inteiro. No mesmo dia, revisão curta do que ainda não tinha commit: aviso de privacidade, falas provisórias e nomes das barracas. Depois, a planta em blocos da Etapa 4, também sem commit: nada bloqueia o PR, com a pendência das imagens do Google abaixo. Por último, a arte do mapa da Etapa 4, também sem commit: nada bloqueia o PR; a mesma pendência continua aberta.

Feita por um agente, não por advogado: não é parecer jurídico. Este arquivo é público, então não traz nome nem detalhe de ninguém. O relato completo fica com a Delciane, fora do GitHub.

**Obrigação** é o que lei, licença ou termo de uso pede. **Risco** é o que pode dar problema, dependendo do caso. **Cuidado** é só prudência.

## Resolver já

| Ponto | Situação | O que fazer | Quem | Fonte |
| --- | --- | --- | --- | --- |
| Pessoas reais (risco) | Personagem inspirado em gente de verdade usa nome, aparência e fala dessa pessoa. A lei permite que ela peça para parar o uso e, conforme o caso, indenização. O repositório público já conta como divulgação. A Delciane confirmou em 23/12/2026 que todos autorizaram. | Guardar as respostas. Para qualquer pessoa nova, ter um "sim" por escrito, mostrando nome, desenho e falas (mensagem guardada serve de registro). Quem não quiser: nome, aparência e fala trocados. Apagar só do arquivo não basta: o histórico do Git guarda a versão antiga. | Delciane | [Constituição][cf], art. 5º, X; [Código Civil][cc], arts. 17 a 21; [LGPD][lgpd], arts. 5º, 7º, 8º e 11 |
| Imagens do Google (obrigação) | As regras do Google proíbem capturar o Street View e criar dados a partir dele, por decalque ou digitalização. Na planta da Etapa 4, a maioria das referências é captura do Google. Dela saíram, a olho e sem decalque, itens que o OpenStreetMap não tem (lista em `docs/planta.md`). A arte do mapa é desenhada por código e não mostra sinal de decalque, mas mantém essas posições e as cores de algumas fachadas (fontes em `largo_dados.py`). Nenhuma imagem do Google foi publicada: risco baixo, mas não é situação regular. | Não tirar mais nada dessas capturas. O prazo era antes da arte final; a arte foi feita sem isso. Aprovar o PR da arte é aceitar que fique para antes de publicar o jogo: refazer esses itens e as cores das fachadas com fotos próprias, medida no local ou foto com licença livre; o que não tiver fonte vira invenção assumida ou sai. | Quem fornece fotos e quem desenha o mapa | [Regras do Google][geo] |

## Resolver antes de publicar

| Ponto | Situação | O que fazer | Quem | Fonte |
| --- | --- | --- | --- | --- |
| Crédito do mapa (obrigação) | O crédito está na tela de título, e o link em `public/privacidade.html`. No repositório, `docs/planta.md` avisa que os dados derivados seguem a ODbL. O mesmo aviso, com link para a licença, está em `public/privacidade.html`. | Manter o crédito e o aviso e continuar sem enviar o arquivo bruto ao GitHub: ele traz nomes de usuários e pode trazer telefones. | Interface | [Regras de crédito][osm]; [ODbL][odbl], 4.2 a 4.6 |
| Aviso do Phaser (obrigação) | A licença MIT exige que o aviso acompanhe o jogo. O `build` testado **remove** esse aviso. | Incluir os avisos do Phaser e do eventemitter3 em um arquivo público, com link nos créditos. | DevOps | `LICENSE.md` do Phaser |
| Classificação indicativa (obrigação provável) | Jogo só digital é autoclassificado, sem pedido prévio. A regra antiga dispensava jogo de navegador; não achamos essa dispensa na atual. Também não achamos exceção para jogo gratuito. | Perguntar ao Ministério da Justiça como classificar um jogo gratuito de navegador. Contar que há oferta de bebida alcoólica, sem consumo. Mostrar a faixa ao abrir. | Delciane, com apoio da equipe | [Portaria 1.048/2025][port], arts. 5º, 45 e 50 |
| Crianças e adolescentes (acompanhar a regra) | A lei vale para o que é direcionado a menores ou de "acesso provável" por eles. Este jogo não parece ser direcionado, e não tem conta, chat, compra, anúncio nem coleta. | Manter assim e informar a faixa etária. Rever se algo mudar. | Equipe | [ECA Digital][eca], arts. 1º, 6º, 8º e 39; [Marco dos Games][games], arts. 15 a 17 |
| Nome da banda (risco baixo) | O nome da banda real foi trocado por um fictício, escolhido pela Delciane em 23/12/2026. Uma busca na web não achou banda com o nome novo; o registro de marcas não foi consultado. | Não copiar integrantes, logotipo nem músicas de banda real. Conferir no INPI se o jogo render dinheiro. | Equipe | [Lei de Marcas][lpi], arts. 124, 129 e 189 |
| Comércios (risco) | Os nomes são fictícios, por decisão da Delciane, mas dois ainda lembram comércios reais. A planta também mostra os nomes reais da galeria e da paróquia, só para indicar o lugar: risco baixo. Não consultamos o registro de marcas. | A arte do mapa não tem letreiro nem logotipo. Manter assim: não copiar os de comércios reais. Conferir os nomes no INPI ou usar nomes mais distantes, sobretudo se o jogo render dinheiro. | Delciane e pixel artist | [Lei de Marcas][lpi], arts. 132, 189 e 195 |
| Música do palco (obrigação) | A compositora escolhida morreu em 1935: a obra dela está em domínio público. Letra de outro autor, arranjo novo e gravação têm direitos próprios. | Música escolhida: "Corta-Jaca", instrumental de longe e cantada quando a Del se aproxima (24/12/2026). Há duas letras, de outros autores: uma de Machado Careca e outra de Tito Martins e Bandeira de Gouvêa ([acervo da compositora](https://chiquinhagonzaga.com/acervo/?musica=gaucho)). Falta a data de morte de cada autor: a letra só está livre 70 anos depois, contados do 1º de janeiro seguinte. Sem essa confirmação, cantar só a melodia, sem palavras. Partir de edição antiga da partitura, conferindo editora e data, e fazer gravação própria, com autorização escrita de quem tocar. Guardar a origem. | Delciane e áudio | [Lei 9.610][lda], arts. 14, 41, 90, 93 e 96 |
| Tela inicial inspirada em outro jogo (risco baixo) | Estilo e ideia são livres; desenho, personagens e textos não. O outro jogo é da própria Delciane, então não há autorização a pedir. | Nada. Continua valendo a regra do projeto: só o estilo. | Resolvido | [Lei 9.610][lda], arts. 7º, 8º e 29 |
| Privacidade do site (cuidado) | O jogo não coleta nada, mas o Cloudflare recebe dados técnicos, como o IP, de quem acessa. | O aviso está em `public/privacidade.html`, aberto pela tela de título. Antes de publicar, a Delciane confirma que o e-mail do aviso existe e é dela: sem isso, pedidos de privacidade iriam para um desconhecido. Na publicação, deixar desligados o Web Analytics e o Bot Fight Mode: o segundo grava o cookie `__cf_bm`, e o aviso diz que não há cookies. Se um deles for ligado, o aviso muda antes. | Delciane (contato) e DevOps | [LGPD][lgpd], arts. 9º e 18; [Cloudflare][cfp]; [cookies][cfc] |
| Nomes das barracas (risco baixo) | "Boa" lembra a propaganda de uma cerveja conhecida. É palavra comum, e o jogo é gratuito e não vende bebida. Não consultamos o registro de marcas. | Não usar cores, logotipo nem frase de cerveja na barraca. Conferir no INPI, sobretudo se o jogo render dinheiro. Se o outro nome for apelido de alguém, ter o "sim" dessa pessoa. | Delciane e pixel artist | [Lei de Marcas][lpi], arts. 132 e 189 |

## Acompanhar

- **Se o jogo render dinheiro**, refazer a revisão: pesam mais as autorizações de pessoas, os nomes e as marcas.
- **Outras fotos de referência** vieram da internet e têm autor. Servem para observar; não copiar o enquadramento nem colocar no jogo. Não usar pessoas reconhecíveis das fotos como figurantes.
- **Folha de referência da Del:** o arquivo indica criação com ferramenta da OpenAI. Guardar essa informação; não verificamos os termos.
- **Celebridades e marcas citadas em falas:** risco baixo em conversa curta; evitar atribuir fato ofensivo a alguém.
- **Origem dos vendedores:** desenhar sem estereótipo de nacionalidade ou cor.

## Está ok

- O jogo gerado, aberto sem `?debug`, só pediu arquivos do próprio site e não gravou nada no navegador (sem cookies nem armazenamento).
- As fotos de referência não estão no GitHub, nem no histórico.
- Os commits usam e-mail de "não responda".
- A fonte de letras foi desenhada para o jogo, conforme o código. Não há som ainda.
- As licenças das dependências permitem o uso. Só Phaser e eventemitter3 (MIT) vão dentro do jogo.
- Teatro, igreja, monumento e calçamento podem ser desenhados: são obras em lugar público ([Lei 9.610][lda], art. 48). A arte do mapa os mostra só por fora.
- As imagens do mapa não têm pessoas reais, dados pessoais nem metadados. Pela [ODbL][odbl] (4.3 e 4.5), imagem feita a partir dos dados pede o crédito, que já existe, mas não precisa seguir a ODbL. O `largo.tmj` segue.

## Conferência antes de publicar

- [ ] Um "sim" por escrito de cada pessoa retratada, ou personagem trocado
- [ ] Nomes dos comércios conferidos
- [ ] Nenhuma imagem do Google ou da internet no jogo; mapa sem decalque nem item estimado por captura do Google
- [ ] Créditos: OpenStreetMap, Phaser, eventemitter3 e música
- [ ] Música, arranjo e gravação com origem e autorização guardadas
- [ ] Faixa etária definida e visível
- [ ] Aviso de privacidade completo e no ar; Web Analytics e Bot Fight Mode desligados
- [ ] Nova revisão jurídica da versão final

[cf]: https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm
[cc]: https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm
[lgpd]: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
[lda]: https://www.planalto.gov.br/ccivil_03/leis/l9610.htm
[lpi]: https://planalto.gov.br/ccivil%5F03/LEIS/L9279.htm
[eca]: https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/Lei/L15211.htm
[games]: https://planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l14852.htm
[port]: https://bibliotecadigital.mj.gov.br/bitstream/1/15993/2/PRT_GM_2025_1048.pdf
[geo]: https://about.google/brand-resource-center/products-and-services/geo-guidelines/
[osm]: https://osmfoundation.org/wiki/Attribution
[odbl]: https://physionet.org/about/licenses/open-data-commons-open-database-license-v10/
[cfp]: https://www.cloudflare.com/privacypolicy/
[cfc]: https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/
