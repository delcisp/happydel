# Plano da Etapa 7: o que muda no cenário

Estado: itens 1, 3, 4, 5, 7 e 8 e gente sentada feitos em 24/12/2026 e aprovados com a Etapa 7. No fim, as mesas do Tambaqui ficaram em (-70,50) e (-70,56), e a segunda ficou vazia, porque está colada no Luiz Felipe. Sentam 41 pessoas, uma por banco.

As fotos serviram só para observar luz, cores e posições. Nenhuma foi recortada, medida ou copiada.
Posições em metros do mapa (gx, gy). **(est.)** = estimativa minha, sem medida.
"Conferido" = testado com a colisão do gerador, em memória, sem gravar nada no jogo.

## 1. Monumento: acender a estátua do topo — pequeno
- **Fotos:** 16 e 15. A pedra fica dourada até em cima e a estátua do alto recebe luz clara.
- **Hoje:** a luz morre nas colunas e a estátua fica azul-escura.
- **Muda:** mais um foco em `LUZ_MONUMENTO` (`largo_dados.py`), em (-2,5; 69,2), raios 2,6 x 2,4. Testei: tira o azul, mas o bronze ainda fica escuro. Por isso também clarear os tons em `grupo_do_alto()` (`arte/monumento.py`).
- **Risco:** nenhum na colisão ou no desempenho; a luz já sai pintada.

## 3. Teatro: fachada mais clara — médio
- **Fotos:** 1, 4, 6, 7 e 11. Paredes rosa-salmão claro, colunas e frontão quase brancos, luz mais forte no pé de cada coluna.
- **Hoje:** as paredes estão num rosa avermelhado e a luz é igual em toda a coluna.
- **Muda, em `arte/teatro.py`:** um rosa próprio mais claro no lugar do `ROSA` que vem de `predios.py`; luz que sobe em `na_frente()` (colunas) e no frontão em `portico()`; mais força em `teatro()` e `luzes_teatro()`.
- **Não usar** as faixas amarelas e laranja da foto 7: é uma iluminação só daquela noite, e seria repetir a cena de uma foto.
- **Risco:** nenhum na colisão. A tela inicial usa o mesmo desenho (`assets-src/telas/titulo.py`): só muda se for gerada de novo. Decidir se acompanha.

## 4. Igreja: mais luz no alto e relógio azul — pequeno a médio
- **Fotos:** 12, 13 e 15. Luz branca na base da ponta da torre e no triângulo da frente, sinos amarelos, relógio azul aceso.
- **Hoje:** o relógio é branco e a ponta da torre está quase apagada.
- **Muda, em `arte/lado.py`:** disco azul com ponteiros claros em `face_da_torre()`; focos no alto em `luzes_paroquia()`; borda clara do triângulo em `frente_da_nave()` e da ponta em `paroquia_lado()`.
- **Risco:** nenhum na colisão. Cor da parede continua a de hoje: a foto 12 está azulada e as outras não.

## 5. Postes misturados — médio
- **Fotos:** curvo com lanterna pendurada na 3 (e na 5); altos de luz branca nas 1, 4, 5, 13 e 16.
- **Curvos, 7 (est.):** Rua José Clemente (-69,-8), (-69,16), (-69,29), (-66,49), (-66,66), (-65,84) e (-72,86). Braço virado para a rua.
- **Altos de luz branca, 6 (est.):** (27,67), (23,88), (44,57), (45,0), (45,26) e (45,86), do lado da igreja.
- **Ficam como estão:** os outros 18, inclusive os quatro em volta do monumento, para ele seguir dourado.
- **Muda:** dois desenhos novos ao lado de `poste()` (`arte/praca.py`); a lista de postes ganha o modelo (`largo_dados.py`); `contornaveis()` escolhe o desenho (`montar_arte.py`).
- **Luz branca:** cor nova em `luz.py`. Hoje `em_degraus()` só mistura duas cores (quente e rosa); precisa aceitar três, em `montar_arte.py`, e `focos()` separar os postes brancos.
- **Risco:** mesmo pé de 1 x 1 m, então o caminho da Del não muda. O desenho mais alto não pode tapar a igreja nem as falas: conferir na tela.

## 6. Luzinhas nas árvores — só o print
- **Fotos:** 13 e 15. Muitos pontinhos claros no tronco e nos galhos, até entrar na copa.
- **Print:** entregue à parte, com 4 árvores da parte de cima da praça.
- **Se for aprovado:** pequeno. Os pontos entram no brilho de `arvore()` (`arte/praca.py`), com uma poça de luz a mais em `focos()`. Sem mudança na colisão. Fixas; piscar pediria código novo.

## 7. Mais mesas de madeira, perto dos bares — médio
- **Fotos:** 3, 4 e 5. Mesas e cadeiras de madeira, simples, sem guarda-sol, bem juntas e cheias de gente. Na 3, encostadas nos bares.
- **Posições novas, 6, todas na calçada da Rua José Clemente (conferido):**

| Onde | Mesa (canto de cima, à esquerda) |
| --- | --- |
| Tambaqui de Boa | (-70,51) e (-70,57) |
| Bar verde (`bar_e`) | (-70,73) e (-70,76) |
| Manauara House | (-70,94) e (-70,97) |

- Cada uma ocupa 2 x 1 m. Sobram 2 m até a parede, 2 m de calçada até a rua e pelo menos 2 m entre uma mesa e outra. Nenhuma passagem estreita apareceu e ninguém do mapa fica em cima.
- As cadeiras passam um pouco do bloco, como nas mesas de hoje, sem barrar a Del.
- **Rua Costa Azevedo:** a calçada tem só 2 m e já está cheia. **Opção para a Delciane:** uma segunda fila na pista, que é fechada por grades: (-41,109), (-36,109), (-23,109), (-18,109), (19,109) e (24,109). Também deixa 2 m, mas é rua, não calçada.
- **Bar perto do palco (`bar_d`):** sem mesa. A copa da árvore em (-69,22) taparia a mesa e o quiosque ocupa o resto.
- **Muda:** desenho `mesa_madeira()` em `arte/praca.py`; lista `MESAS_MADEIRA` em `largo_dados.py`; `contornaveis()` e `focos()` em `montar_arte.py`; `colisao()` em `gerar_planta.py`.

## 8. Jardim do Teatro — médio
- **Fotos:** 11 e 12. Estátuas escuras em pedestais claros, iluminados por baixo, e plantas de folhas compridas e pontudas.
- **Hoje:** um vaso em cada pedestal e plantas pequenas.
- **Muda, em `arte/teatro.py`:** `estatua()` troca o vaso por uma figura de bronze, com pose nossa, não a da foto; em `frente()`, as 6 plantinhas de cada lado viram plantas pontudas de 1,5 a 2 m (est.).
- **Risco:** nenhum no caminho: os gramados já são fechados. As folhas não podem passar por cima da cerca viva, porque a Del nunca aparece atrás delas.

## Mais gente — grande
- **Fotos:** 2, 4, 5, 13 e 16. Grupos nas mesas, gente nos bancos, em volta das barracas e andando. Ninguém das fotos será copiado.
- **Andando, caminhos livres de obstáculos fixos (conferido):** gx -26 a 18 em gy 60; -26 a 18 em gy 98; -56 a -46 em gy 40; -56 a -40 em gy 70; -56 a -46 em gy 87; 23 a 31 em gy 16. Falta cruzar com as outras pessoas do mapa.
- **Nas mesas:** 2 por mesa nas 6 novas e em parte das 12 de bar que já existem (não a dos amigos) (est. 16 a 20 pessoas).
- **Nos bancos:** começar pelos virados para quem joga: (-36,47), (-32,55), (-23,54), (10,54), (-38,27) (est. 8 a 10 pessoas no total).
- **Muda, desenho:** quadros sentados de frente, de costas e de lado e mais pessoas em `assets-src/sprites/figurantes/`. Só 4 das 14 pessoas têm caminhada; sem desenhar outras, elas se repetem.
- **Muda, código (outro agente):** `src/systems/extras.ts` não conhece "sentado" e limita a folha a 14 pessoas. `tests/unit/largo.test.ts` proíbe figurante em cima de obstáculo, e quem senta fica em cima do banco. A ordem de desenho com a mesa também precisa de regra.
- **Desempenho:** 36 figurantes custaram menos de 1 ms por quadro. O dobro deve caber (est.); medir antes de fechar.

## Ordem sugerida
1. Itens 1, 4, 3 e 8: só desenho e luz. 2. Item 5. 3. Item 7. 4. Gente sentada e andando, que depende das mesas.

## Decidido e em aberto
- Escolha da Delciane em 24/12/2026: itens 1, 3, 4, 5, 7 (mesas perto dos bares) e 8, mais gente andando e sentada nas mesas dos bares e nos bancos. O item 2, jatos da fonte, ficou de fora.
- Luzinhas nas árvores: ela pediu primeiro a imagem e aprovou no mesmo dia. Estão em 14 árvores.
- Segunda fila de mesas na pista da Rua Costa Azevedo: não entra, a menos que ela peça.
- A tela inicial fica como foi aprovada, sem acompanhar o Teatro mais claro.
- Começa depois da abertura (Etapa 6). Gente andando e duplas tirando foto vêm da branch da abertura; aqui só entram as poses sentadas. Os limites de pessoas e de caminhada citados acima são os da main e mudam com essa branch.
- Fotos observadas (não guardadas): https://oeldoradoeaqui.blogspot.com/2010/10/largo-de-sao-sebastiao-manaus.html. Os números são a ordem delas na página, de 2010. Ela vai trazer fotos próprias depois.
