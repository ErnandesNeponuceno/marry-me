/**
 * MARRY ME - Aliança, buquê e coração: sprites e desenho.
 */
import { img } from '../assets/images';
import { OUTLINE } from '../core/config';
import { blit, drawGlow, drawStar, makeSprite, scaledCrop } from '../core/utils';

const HEART_ROWS = [
    '.rrr..rrr.',
    'rLLrrrrrrR',
    'rLrrrrrrrR',
    'rrrrrrrrrR',
    '.rrrrrrrR.',
    '..rrrrrR..',
    '...rrrR...',
    '....rR....'
];

const HEART_COLORS = {
    red:  { r: '#ff3b6b', L: '#ffc2d1', R: '#c9184a' },
    pink: { r: '#ff8fb1', L: '#ffe0ea', R: '#e0527e' },
    gold: { r: '#ffd166', L: '#fff3c4', R: '#d99a1e' },
    white:{ r: '#ffffff', L: '#ffffff', R: '#e6d2e0' },
    dark: { r: '#7a6a8a', L: '#a090b0', R: '#4a3a5a' }
};

export function heartSprite(name, u) {
    name = HEART_COLORS[name] ? name : 'red';
    return makeSprite('heart_' + name + '_' + u, HEART_ROWS, HEART_COLORS[name], u, OUTLINE);
}

const BOUQUET_ROWS = [
    '...pp..ww...',
    '..pyyp.wyw..',
    '..pppp.www..',
    '.g..RRRR.g..',
    '..g.RyyR.g..',
    '..gg.RR.gg..',
    '...gggggg...',
    '..wwwwwwww..',
    '..wrrrrrrw..',
    '...wrRRrw...',
    '...WWWWWW...',
    '....WWWW....',
    '.....WW.....'
];

const BOUQUET_PAL = {
    p: '#ff8fb1', y: '#ffd166', w: '#fff4f0', W: '#e8d5df',
    R: '#e63946', r: '#ff4d6d', g: '#4caf50'
};

// --- Aliança (img/anel: 4 quadros girando) e buquê (img/items/buque) em imagens ---
const ANEL_IMGS = [1, 2, 3, 4].map(n => img('anel/anel-frame-' + n));

const ANEL_CROP = { x: 100, y: 65, w: 312, h: 383 };    // imagens de 512 px, anel centralizado

const ANEL_DRAW_H = 30;

const ANEL_CACHE = {};

export function anelFrame(i) {
    const im = ANEL_IMGS[i];
    if (!im.complete || im.naturalWidth === 0) return null;
    if (!ANEL_CACHE[i]) {
        const th = ANEL_DRAW_H;
        ANEL_CACHE[i] = scaledCrop(im, ANEL_CROP, Math.round(th * ANEL_CROP.w / ANEL_CROP.h), th, 512);
    }
    return ANEL_CACHE[i];
}

const BUQUE_IMG = img('items/buque');

const BUQUE_CROP = { x: 180, y: 115, w: 664, h: 815 };  // imagem de 1024 px, buquê centralizado

const BUQUE_DRAW_H = 48;

let BUQUE_CANVAS = null;

export function buqueCanvas() {
    if (!BUQUE_IMG.complete || BUQUE_IMG.naturalWidth === 0) return null;
    if (!BUQUE_CANVAS) {
        const th = BUQUE_DRAW_H;
        BUQUE_CANVAS = scaledCrop(BUQUE_IMG, BUQUE_CROP, Math.round(th * BUQUE_CROP.w / BUQUE_CROP.h), th, 1024);
    }
    return BUQUE_CANVAS;
}

export function drawRing(c, ring, frame) {
    const bob = Math.sin(frame * 0.08 + ring.bobOffset) * 4;
    drawGlow(c, ring.x, ring.y + bob, 26, '#fff1a8', 0.45);
    // gira nos 4 quadros: de frente, 45°, de lado, 45° do outro lado
    const im = anelFrame(Math.floor(frame / 9 + ring.bobOffset * 3) % 4);
    if (im) blit(c, im, ring.x, ring.y + bob + im.height / 2, false);
    if (Math.floor(frame / 9 + ring.bobOffset * 3) % 6 === 0) drawStar(c, ring.x + 9, ring.y + bob - 9, 3, '#fff8d0');
}

// --- Câmera fotográfica em imagem (items): quadro normal e quadro com flash ---
const CAMERA_IMGS = ['camera-1', 'camera-2'].map(n => img('items/' + n));

const CAMERA_CROP = { x: 120, y: 256, w: 782, h: 512 };   // imagens de 1024 px, câmera centralizada

const CAMERA_DRAW_H = 40;

const CAMERA_CACHE = {};

export function cameraImage(i) {
    const im = CAMERA_IMGS[i];
    if (!im.complete || im.naturalWidth === 0) return null;
    if (!CAMERA_CACHE[i]) {
        const th = CAMERA_DRAW_H;
        CAMERA_CACHE[i] = scaledCrop(im, CAMERA_CROP, Math.round(th * CAMERA_CROP.w / CAMERA_CROP.h), th, 1024);
    }
    return CAMERA_CACHE[i];
}

export function drawItem(c, item, frame) {
    const bob = Math.sin(frame * 0.07 + item.x * 0.01) * 5;
    if (item.type === 'camera') {
        drawGlow(c, item.x, item.y + bob, 40, '#bfefff', 0.6);
        const flashOn = Math.floor(frame / 30) % 2 === 0;
        const cam = cameraImage(flashOn ? 1 : 0);
        if (cam) blit(c, cam, item.x, item.y + bob + cam.height / 2, false);
        if (Math.floor(frame / 8) % 5 === 0) drawStar(c, item.x + 20, item.y + bob - 16, 4, '#ffffff');
    } else if (item.type === 'bouquet') {
        drawGlow(c, item.x, item.y + bob, 40, '#ffb3d1', 0.6);
        const bq = buqueCanvas();
        if (bq) blit(c, bq, item.x, item.y + bob + bq.height / 2, false);
        else blit(c, makeSprite('bouquet', BOUQUET_ROWS, BOUQUET_PAL, 3, OUTLINE), item.x, item.y + bob + 20);
        if (Math.floor(frame / 8) % 5 === 0) drawStar(c, item.x + 16, item.y + bob - 16, 4, '#fff3b8');
    } else {
        const pulse = 1 + Math.sin(frame * 0.14) * 0.12;
        drawGlow(c, item.x, item.y + bob, 38, '#ff6f91', 0.6);
        blit(c, heartSprite('red', 3), item.x, item.y + bob + 13, false, pulse, pulse);
        if (Math.floor(frame / 9) % 4 === 0) drawStar(c, item.x - 14, item.y + bob - 12, 3, '#ffffff');
    }
}

// --- Terno do fim da fase 4 (terno): terno do noivo e terno branco da noiva, 2 quadros cada ---
const TERNO_IMGS = {
    male:   [1, 2].map(n => img('terno/terno-noivo-' + n)),
    female: [1, 2].map(n => img('terno/terno-noiva-' + n))
};

// imagens de 512 px; área útil de cada par e altura em que são desenhadas
const TERNO_CROP = { male: { x: 142, y: 86, w: 226, h: 402 }, female: { x: 134, y: 66, w: 242, h: 422 } };

const TERNO_DRAW_H = { male: 76, female: 80 };

const TERNO_CACHE = {};

export function ternoImage(gender, i) {
    const g = gender === 'female' ? 'female' : 'male';
    const im = TERNO_IMGS[g][i];
    if (!im.complete || im.naturalWidth === 0) return null;
    const key = g + i;
    if (!TERNO_CACHE[key]) {
        const crop = TERNO_CROP[g], th = TERNO_DRAW_H[g];
        TERNO_CACHE[key] = scaledCrop(im, crop, Math.round(th * crop.w / crop.h), th, 512);
    }
    return TERNO_CACHE[key];
}

// Aura de brilho em volta do terno: um halo largo e dourado e um núcleo claro, pulsando
const SUIT_AURA = { outer: 130, inner: 80 };   // raios em pixels

function drawSuitAura(c, cx, bottom, frame) {
    const pulse = Math.sin(frame * 0.1);
    drawGlow(c, cx, bottom - 40, SUIT_AURA.outer, '#ffe9a0', 0.44 + pulse * 0.1);
    drawGlow(c, cx, bottom - 40, SUIT_AURA.inner, '#ffffff', 0.56 + pulse * 0.12);
}

// Terno que espera quem corre no fim da fase 4 (o do noivo ou o branco da noiva)
export function drawSuitProp(c, cx, bottom, frame, gender) {
    const im = ternoImage(gender, Math.floor(frame / 30) % 2);
    if (!im) return;
    drawSuitAura(c, cx, bottom, frame);
    blit(c, im, cx, bottom, false);
}
