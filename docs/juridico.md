# Jurídico e conformidade

**Última revisão:** 28/12/2026, commit `23f83b1` (`main`), revisão final da Etapa 9, antes de publicar. A anterior foi em 24/12/2026, commit `26cf53e`.

Feita por um agente, não por advogado: não é parecer jurídico. Este arquivo é público, então não traz nome nem detalhe de ninguém. O relato completo fica com a Delciane, fora do GitHub.

**Obrigação** é o que lei, licença ou termo de uso pede. **Risco** é o que pode dar problema, dependendo do caso. **Cuidado** é só prudência.

## Resolver antes de publicar

| Ponto | Situação | O que fazer | Quem | Fonte |
| --- | --- | --- | --- | --- |
| E-mail do aviso (obrigação) | É o único canal para pedidos de privacidade. Falta confirmar que existe e é da Delciane: se não for, os pedidos vão para um desconhecido. | Criar ou confirmar o endereço e mandar uma mensagem de teste. | Delciane | [LGPD][lgpd], arts. 9º e 18; [Resolução ANPD 2/2022][anpd], art. 11 |
| Imagens do Google (obrigação; risco baixo) | As regras do Google proíbem capturar o Street View e criar dados a partir dele. Alguns itens do mapa foram estimados a olho por capturas. As cinco fachadas que tinham cores tiradas delas foram conferidas nas fotos da Delciane em 28/12/2026; faltam foto o quiosque do fundo da Rua José Clemente e as escadas do Teatro (lista em `docs/planta.md`, atualizada no PR 20). Nenhuma imagem do Google foi publicada. Ficou combinado resolver antes de publicar, e continua igual. | Refazer os itens que faltam com foto própria, medida no local ou invenção assumida. Publicar sem isso é aceitar o risco: decisão da Delciane. | Delciane decide; quem desenha o mapa faz | [Regras do Google][geo] |

## Decisão da Delciane

| Ponto | Situação | O que fazer | Fonte |
| --- | --- | --- | --- |
| Classificação indicativa (obrigação provável) | Jogo só digital dispensa pedido prévio se for autoclassificado no sistema IARC ou em outro autorizado. Não achamos dispensa para jogo gratuito nem regra clara para jogo de navegador fora de loja. O jogo tem oferta de bebida alcoólica, sem consumo. No guia de audiovisual de 2021, incentivar alguém a beber leva a 12 anos: estimativa nossa, não classificação oficial. | Perguntar ao Ministério da Justiça como classificar. Até a resposta, não usar o símbolo oficial; dá para avisar em texto que há oferta de bebida alcoólica. Publicar antes da resposta é um risco a decidir. Recomendável um advogado. | [Portaria 1.048/2025][port], arts. 5º, 13, 43 a 50; [guia de 2021][guia] |
| Licença do repositório (cuidado) | Sem licença, todos os direitos ficam reservados: outras pessoas podem ver o repositório e fazer fork no GitHub, mas não reutilizar o código nem a arte. Os sons e os dados do mapa seguem as próprias licenças. | Nada, se ela quer proteger o jogo. Se quiser liberar o código, escolher uma licença só para ele e deixar arte, personagens, sons e mapa de fora. | [GitHub][ghl] |
| Pessoas reais (risco) | A Delciane confirmou que todos autorizaram. O repositório também descreve em texto a aparência e o tom de pele ligados ao nome, e há falas provisórias que a pessoa não disse. | Guardar um "sim" por escrito que cubra nome, desenho, falas e publicação na internet. Avisar das falas provisórias. Considerar tirar as descrições físicas dos documentos; o histórico do Git guarda a versão antiga. | [Constituição][cf], art. 5º, X; [Código Civil][cc], arts. 17 a 21; [LGPD][lgpd], arts. 5º, 7º, 8º e 11 |

## Acompanhar

- **Se o jogo render dinheiro**, refazer a revisão: pesam mais as autorizações, os nomes, as marcas e a classificação. Conferir então no INPI os nomes da banda, dos comércios e das barracas ([Lei de Marcas][lpi], arts. 124, 132, 189 e 195). O registro não foi consultado.
- **Comércios:** os nomes são fictícios, mas alguns ainda lembram comércios reais. Não copiar letreiro, logotipo nem frase de propaganda.
- **Crianças e adolescentes:** a lei vale também para o que é de "acesso provável" por menores. O jogo não tem conta, chat, compra, anúncio, caixa de recompensa nem coleta. Manter assim e informar a faixa etária quando houver resposta ([ECA Digital][eca], arts. 1º, 6º, 8º, 20 e 39).
- **Letra do Corta-Jaca:** só cantar depois de confirmar a data de morte dos autores da letra. Gravação nova precisa de autorização escrita de quem tocar e cantar ([Lei 9.610][lda], arts. 41, 90, 93 e 96).
- **Nomes antigos no histórico do Git:** a banda real que foi trocada e os nomes antigos das barracas continuam lá. Risco baixo.
- **Fotos da internet**, inclusive as de um blog: só observadas, sem cópia, conforme os registros do projeto. Não copiar enquadramento nem pessoas.
- **Origem dos vendedores:** manter sem estereótipo de nacionalidade ou cor.

## Está ok

- **Corta-Jaca no Brasil:** a compositora morreu em 1935, e o prazo de 70 anos já acabou. O prazo da execução e do fonograma, 70 anos contados da fixação, também acabou ([Lei 9.610][lda], arts. 41 e 96). Um catálogo de gravações põe um disco do mesmo grupo e título entre 1908 e 1912, data que ele marca como não confirmada ([DAHR][dahr]).
- **Corta-Jaca nos Estados Unidos:** a proteção de gravações publicadas antes de 1923 acabou em 31/12/2021 ([Copyright Office][usco]; [17 U.S.C. 1401][usc]).
- **Minueto e churrasqueira (CC BY 4.0):** licença conferida nas páginas do Freesound. Autor, origem, licença e aviso de alteração estão em `public/privacidade.html` e em `docs/sistemas/audio.md`: cumpre a [licença][ccby]. Os sons CC0 não pedem crédito.
- **Cena da cabine:** o Google não reivindica a propriedade do que seus serviços geram ([termos][gterms]) e, na [política de uso][gai], não achamos proibição de publicar. Não dizer que a imagem foi feita só por pessoas. A proteção autoral de imagem gerada por IA é incerta: outros podem copiá-la com menos impedimento.
- **Teatro, monumento e igreja:** obras em lugar público podem ser desenhadas ([Lei 9.610][lda], art. 48). Vale para a vista do telescópio e o postal.
- **Mapa:** o crédito do OpenStreetMap está na tela inicial e no aviso, com link e ODbL ([regras][osm]; [ODbL][odbl]).
- **Figurantes, violinista, motorista e donos das barracas:** inventados, conforme os registros do projeto.
- **Botões de toque e som no modo silencioso:** nenhum problema jurídico encontrado. A tecla M e o botão de som desligam tudo.
- **Encarregado de dados e guarda de registros:** pessoa física de pequeno porte só precisa do canal de contato ([Resolução ANPD 2/2022][anpd], arts. 2º e 11). A guarda de registros por seis meses vale para empresa com fins econômicos ([Marco Civil][mci], art. 15).
- **Repositório:** não achamos fotos, telefone, nome completo nem e-mail pessoal nos arquivos e no histórico; os commits usam e-mail de "não responda", e o único endereço de contato é o do aviso. As imagens PNG não têm metadados de texto.

## Não confirmado

- A página do Wikimedia Commons da gravação não abriu em 28/12/2026; vale a conferência de 24/12/2026.
- A situação da gravação em outros países, além de Brasil e Estados Unidos.
- Se a Portaria 1.048/2025 foi alterada depois e qual é o critério de bebida alcoólica no guia de 2025.
- Os termos da ferramenta que gerou a folha de referência da Del.

## Conferência antes de publicar

- [x] Avisos do Phaser e do eventemitter3 no `dist` (`licencas.txt`, 28/12/2026)
- [ ] E-mail do aviso confirmado e testado
- [ ] Itens e cores vindos de capturas do Google trocados, ou risco aceito pela Delciane
- [x] Aviso de privacidade com o postal e a data nova (28/12/2026)
- [ ] Web Analytics e Bot Fight Mode desligados
- [ ] Classificação indicativa: pergunta enviada ao Ministério da Justiça e decisão da Delciane sobre publicar antes da resposta
- [ ] "Sim" por escrito de cada pessoa retratada, guardado pela Delciane
- [x] Créditos do OpenStreetMap e dos sons
- [x] Música instrumental com origem e licença registradas
- [x] Revisão jurídica da versão final (28/12/2026)

[cf]: https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm
[cc]: https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm
[lgpd]: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
[lda]: https://www.planalto.gov.br/ccivil_03/leis/l9610.htm
[lpi]: https://planalto.gov.br/ccivil%5F03/LEIS/L9279.htm
[eca]: https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/Lei/L15211.htm
[port]: https://bibliotecadigital.mj.gov.br/bitstream/1/15993/2/PRT_GM_2025_1048.pdf
[geo]: https://about.google/brand-resource-center/products-and-services/geo-guidelines/
[osm]: https://osmfoundation.org/wiki/Attribution
[odbl]: https://physionet.org/about/licenses/open-data-commons-open-database-license-v10/
[cfc]: https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/
[mci]: https://planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/L12965.htm
[anpd]: https://www.normasbrasil.com.br/norma/resolucao-2-2022_426801.html
[guia]: https://www.gov.br/mj/pt-br/assuntos/seus-direitos/classificacao-1/guia-pratico/classind-guia-pratico-de-audiovisual-4aed-2021-revisado.pdf
[ghl]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository
[dahr]: https://adp.library.ucsb.edu/index.php/matrix/refer/2000051346
[usco]: https://www.copyright.gov/music-modernization/pre1972-soundrecordings/index.html
[usc]: https://www.copyright.gov/title17/chapter14.pdf
[ccby]: https://creativecommons.org/licenses/by/4.0/deed.en
[gterms]: https://policies.google.com/terms
[gai]: https://policies.google.com/terms/generative-ai/use-policy
