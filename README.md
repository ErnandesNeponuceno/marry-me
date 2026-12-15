# Marry Me (app Android)

Versão em React Native (Expo SDK 58) do jogo de plataforma **Marry Me**. O jogo é desenhado com
[React Native Skia](https://shopify.github.io/react-native-skia/) e reaproveita a lógica do jogo web
(física, fases, vilões, final), que fica na pasta irmã `mary me`.

O app tem a **tela inicial** e as **5 fases** do jogo web (cartão, convidado, câmera, plataformas móveis, Cancelamento e altar). O app pode
ter mais fases que o jogo web.

## Como rodar

```bash
npm install
npx expo start
```

Abra no Android pelo Expo Go (o Skia já vem no Expo Go) ou num emulador. O app fica sempre em paisagem.

## Verificações

```bash
npx expo lint          # lint
npx tsc --noEmit       # tipos
npm run check          # roda as 5 fases no Node, sem celular (alcance, vilões, chefão, derrota, final)

npm run make-sounds    # gera os efeitos sonoros em assets/sounds (mesmas notas do jogo web)
```

## Imagens

As imagens do app ficam em `assets/game` e são organizadas lá mesmo (por exemplo `ceu/nuvem.png`,
`controles/esquerda.png`, `personagens/noivo/...`). Depois de adicionar, mover ou renomear imagens, rode:

```bash
npm run sync-assets
```

O script gera `src/game/assets/manifest.ts` (a lista de `require()` que o Metro precisa). No código, cada
imagem é chamada pelo caminho dentro de `assets/game` sem a extensão, por exemplo `img('ceu/nuvem')`.
Se mover uma imagem que o jogo já usa, atualize esse nome no código.

## Estrutura

```
src/
├── app/                  # telas (Expo Router)
│   ├── _layout.tsx       # fonte Press Start 2P e navegação sem cabeçalho
│   ├── index.tsx         # tela inicial: capa, escolha do casal, PLAY e menu de teste (só em desenvolvimento)
│   └── game.tsx          # partida: capa de carregamento, jogo, HUD, botões e telas de fim de fase
├── components/game/      # canvas Skia, HUD, botões de toque, janelas RPG e telas de vitória/derrota
├── constants/            # cores e fonte da interface
└── game/                 # o jogo em si (JavaScript, portado do jogo web)
    ├── engine.js         # o que as telas usam: carregar, começar fase, passo, desenho, botões, avisos
    ├── skia/canvas2d.js  # a API do <canvas> do navegador por cima do Skia (o desenho foi portado quase igual)
    ├── assets/           # carregamento das imagens e da fonte; manifesto gerado
    ├── core/             # constantes, estado da partida (objeto S), utilidades, HUD e som (core/audio.js; quem toca é src/game/sounds.ts, com expo-audio)
    ├── levels/           # SÓ DADOS DAS FASES (fase1.js a fase5.js) e a lista de casais
    ├── world/            # cenário, terreno, castelo e vegetação
    ├── entities/         # personagens, vilões, itens, partículas e combate
    ├── scenes/           # montagem da fase, partida, final e desenho de cada quadro
    └── ui/dialogs.js     # balões de fala desenhados no canvas
```

### Diferenças em relação ao jogo web

- O estado da partida, que era global no jogo web, fica no objeto `S` (`src/game/core/state.js`).
- A interface (HUD, telas, botões) é feita com componentes React Native; o jogo só avisa o que mudou.
- Os sons são arquivos WAV gerados por scripts/make-sounds.js com as mesmas notas do Tone.js do jogo web, tocados com expo-audio.
- Na cena final, um toque na tela pula para o fim (no jogo web era a tecla Enter).

### Como criar uma fase nova

1. Copie `src/game/levels/fase1.js` para `faseN.js` e mude os dados.
2. Registre a fase em `src/game/levels/index.js`.
3. Se a fase usar vilões, itens ou cenários que o app ainda não tem, eles precisam ser portados antes.
