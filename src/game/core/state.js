/**
 * MARRY ME - Estado da partida.
 *
 * No jogo web estas variáveis eram globais. Aqui ficam num único objeto S, que todos os módulos
 * leem e alteram (S.player, S.cameraX...). Assim os módulos podem trocar o valor (por exemplo,
 * S.particles = []) sem depender de variáveis globais.
 */

export const S = {
    selectedCouple: 'hetero',      // 'hetero' | 'gay' | 'lesbian'
    gameState: 'START',            // START, PLAYING, PROPOSAL, WIN, GAMEOVER
    currentPhase: 1,
    cameraX: 0,
    frameCount: 0,
    proposalTimer: 0,
    proposalCelebrated: false,
    shakeTimer: 0,
    flashTimer: 0,
    textScale: 1,                  // textos do canvas ficam maiores quando o jogo aparece pequeno
    sceneTheme: 'day',
    SCN: null,                     // cenário em paralaxe da fase (world/scenery.js)

    player: {},
    bride: {},
    platforms: [],
    rings: [],
    items: [],
    enemies: [],
    projectiles: [],
    enemyShots: [],
    enemyBottles: [],
    bottleBursts: [],
    boss: null,                    // chefão Cancelamento (fase 5)
    bossShots: [],
    bossBursts: [],
    bossArena: null,
    bossSpawned: false,
    bossTint: 0,                   // 0 a 1: quanto o céu está avermelhado
    priest: null,                  // padre do altar (fase 5)
    particles: [],
    popups: [],

    // avisos para a interface (HUD, fim de fase). Definido pelo engine.
    emit: () => {}
};

// Controles (os botões de toque ligam e desligam)
export const keys = { left: false, right: false, up: false, shoot: false };
