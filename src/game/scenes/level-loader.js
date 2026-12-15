/**
 * MARRY ME - Monta a fase a partir dos dados de levels/.
 */
import { CASTLE_X, DROP, GROUND_Y, LEVEL_LENGTH, height } from '../core/config';
import { updateHUD } from '../core/hud';
import { S } from '../core/state';
import { ENEMY_DEFS } from '../entities/enemies';
import { LEVELS } from '../levels';
import { initScenery } from '../world/scenery';

// Altura (y do topo) do terreno em x, ou null se ali houver um buraco
export function groundTopAt(x) {
    for (const p of S.platforms) {
        if (p.type === 'ground' && x >= p.x && x < p.x + p.w) return p.y;
    }
    return null;
}

// Cria a fase `phase`. Se omitida, recria a fase atual.
export function resetGame(phase) {
    if (phase !== undefined) S.currentPhase = phase;
    const L = LEVELS[S.currentPhase];
    S.sceneTheme = L.theme;

    S.cameraX = 0;
    S.frameCount = 0;
    S.proposalTimer = 0;
    S.proposalCelebrated = false;
    S.shakeTimer = 0;
    S.flashTimer = 0;

    // Personagem 1: quem faz o pedido
    S.player = {
        x: 120, y: 350, w: 38, h: 54,
        vx: 0, vy: 0,
        speed: 6.2, jumpPower: -13.5,
        grounded: false, facing: 1,
        rings: 0, score: 0, lives: 3,
        invulnTimer: 0, shootCooldown: 0, castTimer: 0,
        power: 0, freeze: 0, emoteTimer: 0,
        runCycle: 0, pose: null, expr: null, ringBox: false, hop: 0,
        gender: S.selectedCouple === 'lesbian' ? 'female' : 'male'
    };

    // Personagem 2: quem recebe o pedido. Na fase 1 corre na frente até o altar.
    S.bride = {
        x: 420, y: 350, w: 38, h: 54,
        vx: 4.55, vy: 0, grounded: false, facing: 1,
        runCycle: 0, pose: null, expr: null, hop: 0,
        speechText: 'CALMA, AINDA NÃO!', speechTimer: 180, charmed: false,
        gender: S.selectedCouple === 'gay' ? 'male' : 'female'
    };

    initScenery(L.seed);

    // Terreno com abismos. Segmentos que se encostam formam degraus e colinas;
    // os que têm espaço entre eles são buracos com água.
    S.platforms = [];
    L.ground.forEach((seg, i) => {
        const prev = L.ground[i - 1], next = L.ground[i + 1];
        const top = GROUND_Y - seg.lift;
        S.platforms.push({
            x: seg.start, y: top, w: seg.end - seg.start, h: height - top + 60, type: 'ground',
            touchL: !!prev && prev.end === seg.start,
            touchR: !!next && next.start === seg.end,
            // altura da parede exposta do degrau (0 se o vizinho é igual ou mais alto)
            stepL: (prev && prev.end === seg.start) ? Math.max(0, seg.lift - prev.lift) : 0,
            stepR: (next && next.start === seg.end) ? Math.max(0, seg.lift - next.lift) : 0
        });
    });

    // Plataformas flutuantes: acompanham a descida do chão, mantendo a mesma altura de pulo
    const floatingPlats = L.plats.map(p => ({ ...p, y: p.y + DROP, h: p.h || 28 }));
    // as que se movem guardam a posição de origem (ver updateMovingPlatforms em play.js)
    floatingPlats.forEach(p => { if (p.move) { p.baseX = p.x; p.baseY = p.y; } });
    S.platforms.push(...floatingPlats);

    // Alianças (somam pontos)
    S.rings = [];
    floatingPlats.forEach(p => {
        if (p.type === 'block') return;
        const count = Math.floor(p.w / 45);
        for (let i = 0; i < count; i++) {
            const ring = { x: p.x + 25 + i * 42, y: p.y - 40, r: 13, collected: false, bobOffset: i * 0.5 };
            if (p.move) { ring.follow = p; ring.ox = ring.x - p.x; ring.oy = ring.y - p.y; }
            S.rings.push(ring);
        }
    });
    for (let x = 500; x < LEVEL_LENGTH - 500; x += 480) {
        const gy = groundTopAt(x);
        const inBlock = S.platforms.some(p => p.type === 'block' && x > p.x - 12 && x < p.x + p.w + 12);
        if (gy !== null && !inBlock) S.rings.push({ x, y: gy - 38, r: 13, collected: false, bobOffset: x * 0.01 });
    }

    // Itens especiais: buquês (poder) e corações (vida extra)
    S.items = L.items.map(i => ({ ...i, y: i.y + DROP, collected: false }));

    // Vilões
    S.enemies = [];
    L.enemies.forEach((spot, idx) => {
        const def = ENEMY_DEFS[spot.type];
        if (!def) return;   // vilão de uma fase que ainda não foi portada para o app
        // platY: o vilão fica em cima de uma plataforma (y dos dados da fase); senão, no chão
        const gy = spot.platY !== undefined ? spot.platY + DROP : (groundTopAt(spot.x) ?? GROUND_Y);
        S.enemies.push({
            id: idx, type: spot.type, groundY: gy,
            x: spot.x, y: gy - def.h, w: def.w, h: def.h,
            vx: -def.speed, vy: 0,
            minX: spot.minX, maxX: spot.maxX,
            hp: def.hp, alive: true, deadT: 0, flash: 0, iframes: 0,
            charge: 0, cool: 80 + (idx * 37) % 70,
            line: def.lines[idx % def.lines.length]
        });
    });

    // Fases em que o parceiro(a) já espera na frente da porta do castelo
    if (L.brideMode === 'wait') {
        const bride = S.bride;
        // com altar, o casal fica centrado nele (o padre no meio): o jogador para 64 px à esquerda dela
        bride.x = CASTLE_X - 10 + (L.altar ? 23 : 0);
        bride.y = (groundTopAt(bride.x) ?? GROUND_Y) - bride.h;
        bride.vx = 0;
        bride.vy = 0;
        bride.grounded = true;
        bride.facing = -1;
        bride.speechText = L.waitText;
        bride.speechTimer = 1;
    }

    // chefão e padre (fase 5)
    S.boss = null;
    S.bossShots = [];
    S.bossBursts = [];
    S.bossArena = null;
    S.bossSpawned = false;
    S.bossTint = 0;
    S.priest = L.altar ? { x: CASTLE_X - 18, y: GROUND_Y - 12 - 66, w: 36, h: 66 } : null;

    S.projectiles = [];
    S.enemyShots = [];
    S.enemyBottles = [];
    S.bottleBursts = [];
    S.particles = [];
    S.popups = [];
    updateHUD(true);
}
