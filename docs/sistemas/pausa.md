# Menu de pausa

Estado: aguarda aprovação. Pedido da Delciane em 02/01/2027.

- O botão no alto à direita ou **Esc** param o jogo e o som. Em conversa, no telescópio e na foto, o botão some e Esc continua sendo deles.
- **Retomar** (ou Esc) volta do mesmo ponto, com a música de onde parou.
- **Começar novamente** volta à tela inicial. O jogo não guarda nada, então tudo recomeça.
- No teclado, setas escolhem e E ou Enter confirma. No toque, os controles somem enquanto o menu está aberto.

| Arquivo | O que faz |
| --- | --- |
| `src/ui/pauseButton.ts` | O botão |
| `src/scenes/PauseScene.ts` | O menu, com `WorldScene` e `UIScene` paradas |
| `src/scenes/worldTalk.ts` | `PAUSE_EVENT`: Esc sem nada aberto |
