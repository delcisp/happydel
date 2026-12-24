# HappyDel — Pacote de referências visuais

Este pacote reúne as imagens enviadas para o HappyDel, organizadas para uso pelo Claude Code.

## Decisões confirmadas
- Engine/stack aprovada: Phaser 4 + TypeScript + Vite.
- Hospedagem: Render.
- Banco de dados: Neon somente se houver necessidade real.
- O jogo acontece **durante a noite**.
- A introdução começa com um carro de aplicativo virando a esquina e estacionando **em frente à Paróquia de São Sebastião**.
- O motorista pergunta: “É aqui?”; Del responde: “Sim, é aqui!”; ela sai do carro e o jogo começa no Largo.
- A protagonista Del deve seguir exatamente a referência aprovada em `03_personagem_del/del_character_sheet_aprovado.png`: pele marrom-escura, cabelo preto liso e muito longo, blusa preta sem mangas, jeans azul, tênis branco, bolsa transversal bege-clara e colar delicado.

## Pastas
- `01_referencias_reais/`: fotos de referência dos locais reais. Fotos diurnas servem para geometria, arquitetura, posição de ruas, calçamento e proporções — não para a iluminação final.
- `02_referencias_noturnas/`: referências de atmosfera e iluminação noturna do Largo.
- `03_personagem_del/`: referência aprovada da protagonista.
- `05_documentacao/`: catálogo visual e manifesto.

## Instruções obrigatórias para Claude Code
1. Tratar fotos reais como referências de localização/arquitetura, não como arte final.
2. O jogo inteiro se passa à noite: céu noturno, iluminação urbana quente, sombras, luzes de estabelecimentos e reflexos coerentes. Não gerar cenas diurnas.
3. A primeira cena deve posicionar o carro na rua em frente à Paróquia de São Sebastião, conforme as referências da pasta `igreja_sao_sebastiao`.
4. Não inventar uma rua, fachada ou posição de desembarque. Se a referência não for suficiente para decidir, perguntar antes de implementar.
5. Manter o Largo reconhecível e respeitar a posição relativa dos pontos de interesse.
6. Não alterar o figurino, tom de pele, cabelo, rosto ou proporções visuais de Del sem aprovação explícita.
7. Antes de produzir sprites finais, propor uma especificação de tamanho, escala, paleta e animações para validação.

## Observação
Algumas referências foram capturadas durante o dia. Elas devem ser usadas para reconstrução espacial e arquitetônica. A ambientação final é noturna, conforme decisão da usuária.


## Correção de 23/12/2026, a pedido da Delciane
- A foto da Casa Luppi foi excluída. A Casa Luppi não aparece no jogo.
- As duas fotos que estavam em `casa_luppi/` são do Teatro Amazonas e agora ficam em `01_referencias_reais/teatro_amazonas/`.
- A pasta de referências do HappyMandy foi excluída. Nada dela serve de referência para o HappyDel.
- Hospedagem: Cloudflare, no lugar do Render. Banco de dados: nenhum.
