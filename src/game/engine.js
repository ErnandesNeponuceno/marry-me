/**
 * MARRY ME - Ponto de entrada do jogo para o app.
 *
 * A tela do jogo (React Native) usa só estas funções: carregar, começar uma fase, avançar um passo,
 * desenhar num SkCanvas, apertar/soltar botões e receber avisos (HUD e fim de fase).
 */
import { loadAllImages, loadGameFont } from './assets/images';
import { BASE_W, SCREEN_H, SCREEN_W, setViewWidth } from './core/config';
import { updateHUD } from './core/hud';
import { S, keys } from './core/state';
import { warmBoss } from './entities/boss';
import { warmCharacters } from './entities/characters';
import { warmEnemyTypes } from './entities/enemies';
import { anelFrame, buqueCanvas, cameraImage, heartSprite, ternoImage } from './entities/items';
import { LEVELS } from './levels';
import { skipProposal } from './scenes/finale';
import { resetGame } from './scenes/level-loader';
import { update } from './scenes/play';
import { draw } from './scenes/render';
import { Ctx2D } from './skia/canvas2d';
import { warmAltar } from './world/altar';
import { CASTLE_DRAW_H } from './world/castle';
import { initScenery, nuvemImage, sunImage } from './world/scenery';
import { getCloudCanvas } from './world/terrain';
import { VEG_DEFS, vegImage } from './world/vegetation';

export const GAME_H = SCREEN_H;

/**
 * Ajusta a área do jogo ao tamanho da tela (em pontos) e devolve a escala e a largura lógica.
 * A altura lógica é 540; em telas mais largas que 16:9 o jogo mostra mais cenário dos lados
 * (no lugar de faixas pretas). Em telas mais estreitas, mantém 960 de largura.
 */
export function fitToScreen(screenW, screenH) {
    const scale = screenW / screenH >= BASE_W / SCREEN_H ? screenH / SCREEN_H : screenW / BASE_W;
    setViewWidth(screenW / scale);
    // textos do canvas ficam maiores quando o jogo aparece pequeno (mesma regra do jogo web)
    S.textScale = Math.min(1.8, Math.max(1, (1 / scale) * 0.8));
    return { scale, viewW: SCREEN_W };
}

let loading = null;

const pause = () => new Promise(r => setTimeout(r, 0));

/** Carrega a fonte e todas as imagens (uma vez só). onProgress recebe de 0 a 1. */
export function loadGame(onProgress) {
    if (!loading) {
        loading = (async () => {
            await loadGameFont();
            await loadAllImages(p => onProgress && onProgress(p));
        })();
    } else if (onProgress) {
        loading.then(() => onProgress(1));
    }
    return loading;
}

/**
 * Deixa prontas (reduzidas e em cache) as imagens que a fase vai desenhar, em pedaços,
 * para a barra de carregamento andar e o primeiro quadro não travar.
 */
export async function preparePhase(phase, onProgress) {
    const L = LEVELS[phase];
    S.currentPhase = phase;   // as imagens de terno (fase 5) dependem da fase
    S.sceneTheme = L.theme;
    initScenery(L.seed);
    const tasks = [
        () => warmCharacters(),
        () => warmEnemyTypes([...new Set(L.enemies.map(e => e.type))]),
        () => { if (L.items.some(i => i.type === 'camera')) { cameraImage(0); cameraImage(1); } },
        () => { if (L.suit) [0, 1].forEach(i => { ternoImage('male', i); ternoImage('female', i); }); },
        () => { if (L.boss) warmBoss(); },
        () => { if (L.altar) warmAltar(); },
        () => { for (let i = 0; i < 4; i++) anelFrame(i); buqueCanvas(); sunImage(); },
        () => { ['red', 'pink', 'gold', 'white', 'dark'].forEach(n => [1, 2, 3, 4, 5].forEach(u => heartSprite(n, u))); },
        () => { vegImage('mato-alto', 22); vegImage('flores-chao', 22); },
        () => { if (!L.altar) { vegImage('castelo-fechado', CASTLE_DRAW_H); vegImage('castelo-aberto', CASTLE_DRAW_H); } },
        () => { L.plats.forEach(p => { if (p.type === 'cloud') getCloudCanvas(p.w + 30); }); }
    ];
    const SCN = S.SCN;
    SCN.clouds.forEach(cl => tasks.push(() => nuvemImage(cl)));
    const seen = {};
    const addVeg = (key, h) => {
        const id = key + '@' + h;
        if (!seen[id]) { seen[id] = 1; tasks.push(() => vegImage(key, h)); }
    };
    SCN.trees.forEach(t => addVeg(t.key, t.h));
    SCN.bushes.forEach(b => addVeg(b.key, b.h));
    SCN.arches.forEach(a => addVeg(a.key, VEG_DEFS[a.key].h));
    SCN.chapels.forEach(a => addVeg(a.key, VEG_DEFS[a.key].h));
    for (let i = 0; i < tasks.length; i++) {
        try { tasks[i](); } catch { /* uma imagem com problema não impede o jogo de abrir */ }
        if (onProgress) onProgress((i + 1) / tasks.length);
        await pause();
    }
}

/**
 * Começa a fase. couple: 'hetero' | 'gay' | 'lesbian'.
 * carry: pontos, alianças e vidas trazidos da fase anterior (ou os do começo da fase, ao repetir).
 */
export function startPhase(phase, couple, carry) {
    S.selectedCouple = couple;
    resetGame(phase);
    if (carry) {
        S.player.score = carry.score;
        S.player.rings = carry.rings;
        S.player.lives = carry.lives;
    }
    Object.keys(keys).forEach(k => { keys[k] = false; });
    S.gameState = 'PLAYING';
    updateHUD(true);
}

/** Para a partida (ao sair da tela). */
export function stopGame() {
    S.gameState = 'START';
    Object.keys(keys).forEach(k => { keys[k] = false; });
}

/** Avança um passo do jogo (chamado 60 vezes por segundo). */
export function step() {
    update();
}

const ctx = new Ctx2D(null);

/** Desenha o quadro atual num SkCanvas de 960x540. */
export function render(canvas) {
    if (S.gameState === 'START' || !S.SCN || !S.player.w) return;
    ctx.setCanvas(canvas);
    ctx.stack.length = 0;
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    draw(ctx);
}

/** Aperta ou solta um botão: 'left' | 'right' | 'up' | 'shoot'. */
export function setKey(name, down) {
    keys[name] = !!down;
}

/** Toque na tela durante a cena final: pula para o fim. */
export function skip() {
    skipProposal();
}

export function getGameState() {
    return S.gameState;
}

/** Recebe os avisos do jogo: ('hud', dados) e ('end', resultado). */
export function setListener(fn) {
    S.emit = fn || (() => {});
}

