# HappyDel

Jogo 2D em pixel art, visto de cima, que se passa à noite no Largo de São Sebastião, em Manaus. Roda no navegador do computador.

## Em que ponto está

**Etapa 2 de 9: configuração técnica.** O que abre hoje é uma **tela técnica de teste**, não o jogo: uma grade com um marcador que anda. Ela serve para conferir se tudo funciona no seu computador. A Del, o mapa do Largo, os personagens e o som entram nas próximas etapas.

## O que instalar antes

Só o **Node.js**, o programa que faz o jogo rodar no computador.

1. Entre em <https://nodejs.org> e baixe a versão **LTS** para o seu sistema.
2. Instale aceitando as opções padrão.

O projeto usa a versão 24.24.0 como referência. Também servem a 22.12 ou mais nova da linha 22, qualquer uma da linha 24 e a 26 em diante. As linhas 23 e 25 não servem.

## Como abrir o jogo

### 1. Abra o terminal
- **Windows:** no menu Iniciar, digite `cmd` e abra o **Prompt de Comando**.
- **macOS:** aperte `Command + Espaço`, digite `Terminal` e abra.
- **Linux:** abra o aplicativo **Terminal**.

### 2. Confira o Node.js
```
node --version
```
Deve aparecer algo como `v24.24.0`. Se der erro, feche e abra o terminal de novo depois da instalação.

### 3. Entre na pasta do projeto
Troque o caminho pelo lugar onde a pasta está no seu computador. As aspas evitam erro com espaços no nome.

Windows:
```
cd /d "C:\Users\SeuNome\Documents\happydel"
```
macOS e Linux:
```
cd "$HOME/Documents/happydel"
```
No macOS e no Linux, a pasta de documentos pode ter outro nome, como `Documentos`.

### 4. Instale o que o jogo usa
Precisa de internet. Só é necessário na primeira vez ou quando o projeto for atualizado.
```
npm install
```

### 5. Rode
```
npm run dev
```
O terminal mostra um endereço, normalmente <http://localhost:5173>. Abra esse endereço no navegador e deixe o terminal aberto enquanto usa.

Na tela de teste, aperte **Enter** para começar e ande com as **setas** ou **WASD**.

Para parar, volte ao terminal e aperte `Ctrl + C`.

## Se algo der errado

| O que aparece | O que fazer |
| --- | --- |
| `node` ou `npm` não é reconhecido | Instale o Node.js, feche o terminal e abra de novo. |
| No Windows, aviso de que "a execução de scripts foi desabilitada" | Você está no PowerShell. Use o **Prompt de Comando** (`cmd`). |
| `package.json` não encontrado (`ENOENT`) | O terminal está em outra pasta. Refaça o passo 3. |
| Página em branco ao abrir o `index.html` com dois cliques | O jogo não abre assim. Use `npm run dev` e o endereço que ele mostra. |

## Comandos

| Comando | Para que serve |
| --- | --- |
| `npm run dev` | Abre o jogo no seu computador, para testar |
| `npm run build` | Confere o código e gera a versão final na pasta `dist` |
| `npm run preview` | Mostra a versão gerada pelo `build`, normalmente em <http://localhost:4173> |
| `npm run typecheck` | Procura erros no código, sem gerar nada |
| `npm test` | Roda os testes automáticos do código |
| `npm run test:e2e` | Testa o jogo em um navegador automático. Na primeira vez, rode antes `npx playwright install` |

## Pastas

| Pasta ou arquivo | O que tem |
| --- | --- |
| `src` | Código do jogo |
| `public` | Imagens e sons que vão junto com o jogo (vazia por enquanto) |
| `assets-src` | Arquivos originais da arte, antes de irem para o jogo (vazia por enquanto) |
| `references` | Referências visuais. As fotos ficam fora do GitHub; veja `ASSET_CATALOG.md` |
| `tests` | Testes automáticos |
| `docs` | Documentação complementar |
| `node_modules` e `dist` | Criadas pelos comandos; podem ser apagadas e geradas de novo |

## Para saber mais

- [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md): etapas, decisões e pendências
- [GAME_DESIGN.md](GAME_DESIGN.md): história, personagens e falas
- [ARCHITECTURE.md](ARCHITECTURE.md): como o código é organizado
- [docs/deploy.md](docs/deploy.md): como o jogo será publicado na internet

O jogo ainda não está publicado. Isso acontece na Etapa 9, com autorização da Delciane.
