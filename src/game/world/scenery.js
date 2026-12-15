/**
 * MARRY ME - Cenário em paralaxe: céu, nuvens, montanhas, colinas e a distribuição dos elementos.
 */
import { img } from '../assets/images';
import { DROP, LEVEL_W, SCREEN_H, SCREEN_W } from '../core/config';
import { S } from '../core/state';
import { blit, drawGlow, drawStar, hash, rect, rng, scaledCrop } from '../core/utils';
import { drawBalloon, drawBuntingPost } from './decorations';
import { ARCH_KEYS, BUSH_KEYS, TEMPLE_KEYS, TREE_KEYS, VEG_DEFS, vegImage } from './vegetation';

const SKY_BANDS = [
    '#e58aa7', '#e88fa8', '#ec97a9', '#f09faa', '#f4a8a8', '#f6b2a4',
    '#f8bc9f', '#f9c79c', '#fbd39b', '#fcdfa3', '#fde8b0', '#fdeec0'
];

// --- Nuvens em imagem (img/ceu): 5 formas neutras, tingidas pelo código conforme a camada e o tema ---
const NUVEM_IMGS = [1, 2, 3, 4, 5].map(n => img('ceu/nuvem-' + n));

// área útil de cada imagem de 512x256 (sem a margem transparente)
const NUVEM_CROPS = [
    { x: 126, y: 70,  w: 260, h: 116 },
    { x: 62,  y: 54,  w: 386, h: 148 },
    { x: 18,  y: 82,  w: 474, h: 90 },
    { x: 46,  y: 38,  w: 420, h: 178 },
    { x: 22,  y: 78,  w: 466, h: 100 }
];

// cor aplicada por cima: hi = nuvens altas, lo = nuvens perto do horizonte
const CLOUD_TINTS = {
    day:   { hi: 'rgba(255, 170, 190, 0.55)', lo: 'rgba(255, 205, 120, 0.55)' },
    dusk:  { hi: 'rgba(190, 120, 200, 0.55)', lo: 'rgba(255, 170, 130, 0.55)' },
    night: { hi: 'rgba(80, 95, 175, 0.55)',   lo: 'rgba(110, 115, 190, 0.5)' },
    morning: { hi: 'rgba(255, 215, 205, 0.5)', lo: 'rgba(255, 225, 150, 0.5)' },
    sunset: { hi: 'rgba(255, 130, 120, 0.55)', lo: 'rgba(255, 170, 90, 0.55)' }
};

// cor por cima do sol, conforme o tema (o dia fica como a imagem)
const SUN_TINTS = { dusk: 'rgba(255, 140, 60, 0.4)', morning: 'rgba(255, 190, 100, 0.3)', sunset: 'rgba(255, 100, 40, 0.45)' };

// --- Sol em imagem (img/ceu) ---
const SOL_IMG = img('ceu/sol');

const SOL_CROP = { x: 120, y: 120, w: 784, h: 784 };      // imagem de 1024 px

const SOL_DRAW = 100;

// transparência do sol: 1 = totalmente visível, menor = mais apagado ao fundo
const SOL_ALPHA = 0.5;

const CEU_CACHE = {};

export function sunImage() {
    if (!SOL_IMG.complete || SOL_IMG.naturalWidth === 0) return null;
    const tint = SUN_TINTS[S.sceneTheme];
    const key = 'sol_' + (tint ? S.sceneTheme : 'day');
    if (!CEU_CACHE[key]) {
        const cv = scaledCrop(SOL_IMG, SOL_CROP, SOL_DRAW, SOL_DRAW, 1024);
        if (tint) {
            const g = cv.getContext('2d');
            g.globalCompositeOperation = 'source-atop';
            g.fillStyle = tint;
            g.fillRect(0, 0, SOL_DRAW, SOL_DRAW);
        }
        CEU_CACHE[key] = cv;
    }
    return CEU_CACHE[key];
}

const NUVEM_CACHE = {};

export function nuvemImage(cl) {
    const im = NUVEM_IMGS[cl.shape];
    if (!im.complete || im.naturalWidth === 0) return null;
    const key = cl.shape + '_' + cl.h + '_' + (cl.gold ? 'g' : 'p') + '_' + S.sceneTheme;
    if (!NUVEM_CACHE[key]) {
        const crop = NUVEM_CROPS[cl.shape];
        const w = Math.round(cl.h * crop.w / crop.h);
        const cv = scaledCrop(im, crop, w, cl.h, 512);
        const g = cv.getContext('2d');
        const t = CLOUD_TINTS[S.sceneTheme] || CLOUD_TINTS.day;
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = cl.gold ? t.lo : t.hi;
        g.fillRect(0, 0, w, cl.h);
        NUVEM_CACHE[key] = cv;
    }
    return NUVEM_CACHE[key];
}

export function initScenery(seed) {
    const r = rng(seed || 2026);
    const SCN = { clouds: [], trees: [], arches: [], chapels: [], posts: [], bushes: [], balloons: [], petals: [] };
    S.SCN = SCN;

    // Nuvens: rosadas no alto (lentas) e douradas perto do horizonte
    for (let i = 0; i < 26; i++) {
        SCN.clouds.push({ x: i * 340 + r() * 200, y: 25 + r() * 110, u: 4 + Math.floor(r() * 4), f: 0.08, gold: false,
            shape: Math.abs(hash(i * 17 + 3)) % 5, h: [34, 42, 50][(Math.abs(hash(i * 17 + 3)) >>> 4) % 3], flip: (Math.abs(hash(i * 17 + 3)) >>> 8) % 2 === 1 });
    }
    for (let i = 0; i < 26; i++) {
        SCN.clouds.push({ x: i * 330 + r() * 160, y: 250 + r() * 60, u: 6 + Math.floor(r() * 4), f: 0.2, gold: true,
            shape: Math.abs(hash(i * 23 + 501)) % 5, h: [46, 56, 66][(Math.abs(hash(i * 23 + 501)) >>> 4) % 3], flip: (Math.abs(hash(i * 23 + 501)) >>> 8) % 2 === 1 });
    }

    // Camada média (0.5): árvores em flor, arcos de casamento e capelas
    // A ordem é fixa (e não sorteada) para arcos e templos sempre aparecerem no trecho jogável.
    const SLOT_KINDS = ['tree', 'tree', 'arch', 'tree', 'temple', 'tree', 'arch', 'tree'];
    let slot = 0;
    for (let x = 80; x < LEVEL_W * 0.5 + 1200; x += 170 + r() * 150) {
        const kind = SLOT_KINDS[slot++ % SLOT_KINDS.length];
        // ~15% das árvores deixam de aparecer (espaço vazio no cenário)
        if (kind === 'tree' && hash(slot * 7 + 3) % 100 < 15) continue;
        if (kind === 'tree') {
            const key = TREE_KEYS[Math.floor(r() * TREE_KEYS.length)];
            const hMul = [0.9, 1, 1.1][Math.floor(r() * 3)];
            // s, v e pine eram do desenho por código do jogo web; os sorteios ficam para manter o mesmo cenário
            SCN.trees.push({ x, s: 0.8 + r() * 0.5, v: Math.floor(r() * 3), pine: r() < 0.45, key, h: Math.round(VEG_DEFS[key].h * hMul) });
        }
        else if (kind === 'arch') SCN.arches.push({ x, key: ARCH_KEYS[SCN.arches.length % ARCH_KEYS.length] });
        else SCN.chapels.push({ x, key: TEMPLE_KEYS[SCN.chapels.length % TEMPLE_KEYS.length] });
    }

    // Camada próxima (0.75): postes com bandeirolas, arbustos floridos e balões de coração
    for (let x = 40; x < LEVEL_W * 0.75 + 1200; x += 300 + r() * 120) {
        SCN.posts.push({ x, span: 300 });
    }
    // cada varal vai até o próximo poste
    for (let i = 0; i < SCN.posts.length - 1; i++) {
        SCN.posts[i].span = SCN.posts[i + 1].x - SCN.posts[i].x;
    }
    for (let x = 0; x < LEVEL_W * 0.75 + 1200; x += 90 + r() * 130) {
        const key = BUSH_KEYS[Math.floor(r() * BUSH_KEYS.length)];
        const hMul = [0.9, 1, 1.1][Math.floor(r() * 3)];
        SCN.bushes.push({ x, s: 0.8 + r() * 0.6, flower: r() < 0.6 ? '#ff8fb1' : '#fff4f0', key, h: Math.round(VEG_DEFS[key].h * hMul) });
    }
    const balloonColors = ['red', 'pink', 'gold', 'white'];
    for (let x = 200; x < LEVEL_W * 0.6 + 1200; x += 260 + r() * 200) {
        SCN.balloons.push({ x, y: 120 + r() * 160, c: balloonColors[Math.floor(r() * 4)], ph: r() * 6 });
    }

    // Pétalas soltas no ar (espaço de tela)
    for (let i = 0; i < 34; i++) {
        SCN.petals.push({
            x: r() * SCREEN_W, y: r() * SCREEN_H, vx: -0.4 - r() * 0.9, vy: 0.3 + r() * 0.7,
            ph: r() * 6, col: ['#ffc2d1', '#ff8fb1', '#ffffff'][Math.floor(r() * 3)]
        });
    }
}

// Céu da fase 2: entardecer mais tarde, do roxo ao laranja, com estrelas
const SKY_BANDS_DUSK = [
    '#4a3a7a', '#58407f', '#6a4685', '#7e4d8a', '#925690', '#a66292',
    '#bb7092', '#cf8090', '#e0928f', '#eca58f', '#f4b995', '#f8cba0'
];

// Céu da fase 4: manhã cedo, do azul claro ao dourado perto do horizonte
const SKY_BANDS_MORNING = [
    '#78aee6', '#85b9ea', '#93c3ec', '#a3cdee', '#b5d6ef', '#c8dfee',
    '#d9e5e8', '#e8ead9', '#f4ebc9', '#fbe9b9', '#fde0ab', '#fdd8a0'
];

// Céu da fase 5: pôr do sol, do roxo ao laranja e ao dourado no horizonte
const SKY_BANDS_SUNSET = [
    '#3d2f73', '#4e3580', '#653a8a', '#7d4090', '#9a4690', '#b84c88',
    '#d45a7c', '#ea6e6c', '#f78a5e', '#fda55c', '#ffc274', '#ffdb94'
];

// Céu da fase 3: noite
const SKY_BANDS_NIGHT = [
    '#434875', '#474d80', '#4c538d', '#515a99', '#5862a5', '#606baf',
    '#6975b8', '#7580c0', '#828bc9', '#9199d1', '#a0a6d9', '#aeb3e0'
];

// --- Lua em imagem (ceu/lua) ---
const LUA_IMG = img('ceu/lua');

const LUA_CROP = { x: 96, y: 96, w: 830, h: 846 };

const LUA_DRAW_H = 80;

function moonImage() {
    if (!LUA_IMG.complete || LUA_IMG.naturalWidth === 0) return null;
    if (!CEU_CACHE.lua) {
        CEU_CACHE.lua = scaledCrop(LUA_IMG, LUA_CROP, Math.round(LUA_DRAW_H * LUA_CROP.w / LUA_CROP.h), LUA_DRAW_H, 1024);
    }
    return CEU_CACHE.lua;
}

function drawNightSky(c, cameraX, frame) {
    const bh = Math.ceil(SCREEN_H / SKY_BANDS_NIGHT.length);
    SKY_BANDS_NIGHT.forEach((col, i) => rect(c, 0, i * bh, SCREEN_W, bh + 1, col));
    for (let i = 0; i < 110; i++) {
        const h = hash(i * 131 + 7);
        const x = h % SCREEN_W;
        const y = 6 + ((h >> 10) % 300);
        if (Math.floor(frame / 20 + i) % 6 === 0) continue;
        const big = i % 5 === 0;
        rect(c, x, y, big ? 3 : 2, big ? 3 : 2, i % 2 ? '#ffffff' : '#cfe0ff');
        if (big && Math.floor(frame / 16 + i) % 3 === 0) drawStar(c, x + 1, y + 1, 4, '#dfe9ff');
    }
    // lua
    const mx = 700 - cameraX * 0.02;
    drawGlow(c, mx, 110, 150, '#aab8ff', 0.5);
    const moon = moonImage();
    if (moon) c.drawImage(moon, Math.round(mx - moon.width / 2), Math.round(110 - moon.height / 2));
}

function drawSkyAndSun(c, cameraX, frame) {
    const theme = S.sceneTheme;
    if (theme === 'night') { drawNightSky(c, cameraX, frame); return; }
    const dusk = theme === 'dusk';
    const morning = theme === 'morning';
    const sunset = theme === 'sunset';
    const bands = dusk ? SKY_BANDS_DUSK : (morning ? SKY_BANDS_MORNING : (sunset ? SKY_BANDS_SUNSET : SKY_BANDS));
    const bh = Math.ceil(SCREEN_H / bands.length);
    bands.forEach((col, i) => rect(c, 0, i * bh, SCREEN_W, bh + 1, col));
    if (dusk) {
        // estrelinhas que piscam, só na parte de cima do céu
        for (let i = 0; i < 46; i++) {
            const h = hash(i * 131 + 7);
            const x = (h % SCREEN_W);
            const y = 8 + ((h >> 10) % 190);
            if (Math.floor(frame / 24 + i) % 5 === 0) continue;
            rect(c, x, y, i % 3 === 0 ? 3 : 2, i % 3 === 0 ? 3 : 2, i % 2 ? '#fff6d8' : '#ffd9f0');
        }
    }
    // Sol baixo e suave (nas fases 2, 4 e 5 é maior e mais alaranjado)
    const sx = 690 - cameraX * 0.02;
    const sunY = dusk ? 345 : (morning ? 350 : (sunset ? 375 : 300));
    const glowR = sunset ? 240 : ((dusk || morning) ? 190 : 150);
    const glowCol = sunset ? '#ff8a4a' : (dusk ? '#ffb27a' : (morning ? '#ffd9a0' : '#fff6c8'));
    drawGlow(c, sx, sunY, glowR, glowCol, SOL_ALPHA);
    const sun = sunImage();
    if (sun) {
        c.save();
        c.globalAlpha = SOL_ALPHA;
        c.drawImage(sun, Math.round(sx - sun.width / 2), Math.round(sunY - sun.height / 2));
        c.restore();
    }
}

function drawClouds(c, cameraX, gold) {
    S.SCN.clouds.forEach(cl => {
        if (cl.gold !== gold) return;
        const x = cl.x - cameraX * cl.f;
        const im = nuvemImage(cl);
        if (!im) return;
        if (x + im.width < 0 || x > SCREEN_W) return;
        if (cl.flip) {
            c.save();
            c.translate(Math.round(x) + im.width, Math.round(cl.y));
            c.scale(-1, 1);
            c.drawImage(im, 0, 0);
            c.restore();
        } else {
            c.drawImage(im, Math.round(x), Math.round(cl.y));
        }
    });
}

function drawMountains(c, cameraX) {
    const colW = 8;
    const layers = [
        { f: 0.14, base: 430 + DROP, col: '#d7a3b5', cap: '#e8c0cc', amp: 90, k: 0.0042 },
        { f: 0.28, base: 450 + DROP, col: '#c9a1a8', cap: '#dcbcc0', amp: 70, k: 0.0061 }
    ];
    layers.forEach((L, li) => {
        const off = cameraX * L.f;
        for (let sx = 0; sx < SCREEN_W + colW; sx += colW) {
            const wx = sx + off;
            const hgt = L.amp * (0.55 + 0.45 * Math.sin(wx * L.k + li * 2))
                + 26 * Math.sin(wx * L.k * 3.1 + 1.3) + 20;
            const top = Math.round((L.base - hgt) / 4) * 4;
            rect(c, sx, top, colW, L.base - top + 20, L.col);
            rect(c, sx, top, colW, 6, L.cap);
        }
    });
}

function drawHills(c, cameraX, f, base, col, hi, amp, k, phase) {
    const colW = 8;
    const off = cameraX * f;
    for (let sx = 0; sx < SCREEN_W + colW; sx += colW) {
        const wx = sx + off;
        const hgt = amp * (0.6 + 0.4 * Math.sin(wx * k + phase)) + 14 * Math.sin(wx * k * 2.7 + phase * 2);
        const top = Math.round((base - hgt) / 4) * 4;
        rect(c, sx, top, colW, SCREEN_H - top, col);
        rect(c, sx, top, colW, 4, hi);
    }
}

export function drawScene(c, cameraX, frame) {
    if (!S.SCN) initScenery();
    const SCN = S.SCN;
    drawSkyAndSun(c, cameraX, frame);
    drawClouds(c, cameraX, false);
    drawMountains(c, cameraX);
    drawClouds(c, cameraX, true);
    drawHills(c, cameraX, 0.32, 462 + DROP, '#c8d49a', '#dde6b0', 70, 0.0052, 0.5);

    SCN.balloons.forEach(b => {
        const x = b.x - cameraX * 0.6;
        if (x < -40 || x > SCREEN_W + 40) return;
        drawBalloon(c, x, b.y, b.c, frame, b.ph);
    });

    // Camada média (0.5)
    drawHills(c, cameraX, 0.5, 470 + DROP, '#a6c27e', '#bdd896', 48, 0.0081, 1.7);
    const f5 = 0.5;
    SCN.trees.forEach(t => {
        const x = t.x - cameraX * f5;
        if (x < -90 || x > SCREEN_W + 90) return;
        const im = vegImage(t.key, t.h);
        if (!im) return;
        // metade das árvores fica apagada (80%), como se estivesse mais ao fundo
        const far = hash(Math.round(t.x)) % 2 === 0;
        if (far) { c.save(); c.globalAlpha = 0.8; }
        blit(c, im, x, 472 + DROP, false);
        if (far) c.restore();
    });
    SCN.arches.forEach(a => {
        const x = a.x - cameraX * f5;
        if (x < -100 || x > SCREEN_W + 100) return;
        const im = vegImage(a.key, VEG_DEFS[a.key].h);
        if (im) blit(c, im, x, 474 + DROP, false);
    });
    SCN.chapels.forEach(a => {
        const x = a.x - cameraX * f5;
        if (x < -170 || x > SCREEN_W + 170) return;
        const im = vegImage(a.key, VEG_DEFS[a.key].h);
        if (!im) return;
        // um pouco apagado, para parecer parte do fundo distante
        c.save();
        c.globalAlpha = 0.8;
        blit(c, im, x, 474 + DROP, false);
        c.restore();
    });

    // Camada próxima (0.75)
    const f7 = 0.75;
    SCN.posts.forEach(p => {
        const x = p.x - cameraX * f7;
        if (x + p.span < -20 || x > SCREEN_W + 20) return;
        drawBuntingPost(c, x, 466 + DROP, p.span, frame);
    });
    SCN.bushes.forEach(b => {
        const x = b.x - cameraX * f7;
        if (x < -60 || x > SCREEN_W + 60) return;
        const im = vegImage(b.key, b.h);
        if (im) blit(c, im, x, 470 + DROP, false);
    });

    // Véus de cor sobre o cenário distante: roxo (fase 2), azul escuro (fase 3), dourado (fase 4), laranja (fase 5)
    const veil = { dusk: 'rgba(70, 30, 120, 0.16)', night: 'rgba(20, 28, 90, 0.06)',
        morning: 'rgba(255, 210, 150, 0.07)', sunset: 'rgba(255, 110, 60, 0.10)' }[S.sceneTheme];
    if (veil) {
        c.fillStyle = veil;
        c.fillRect(0, 0, SCREEN_W, SCREEN_H);
    }

    // Buracos: sem fundo próprio. O vazio mostra o cenário distante, e a água
    // no fundo é desenhada por drawPitWater (junto do chão).
}

// Pétalas soltas no ar. update = mover (só a cada passo do jogo, não a cada desenho)
export function updateAmbient(frame) {
    if (!S.SCN) return;
    S.SCN.petals.forEach(p => {
        p.x += p.vx + Math.sin(frame * 0.03 + p.ph) * 0.4;
        p.y += p.vy;
        if (p.y > SCREEN_H + 10) { p.y = -10; p.x = Math.random() * SCREEN_W; }
        if (p.x < -10) p.x = SCREEN_W + 10;
    });
}

export function drawAmbient(c, frame) {
    if (!S.SCN) return;
    S.SCN.petals.forEach(p => {
        const wob = Math.sin(frame * 0.08 + p.ph) > 0;
        rect(c, p.x, p.y, wob ? 6 : 4, wob ? 4 : 6, p.col);
    });
}
