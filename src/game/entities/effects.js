/**
 * MARRY ME - Desenho das partículas, dos textos flutuantes e do beijo.
 */
import { img } from '../assets/images';
import { OUTLINE } from '../core/config';
import { S } from '../core/state';
import { blit, drawGlow, drawStar, rect, scaledCrop } from '../core/utils';
import { drawOutlinedText } from '../ui/dialogs';
import { heartSprite } from './items';

export function drawParticle(c, pt) {
    const a = Math.max(0, pt.life / pt.maxLife);
    c.save();
    switch (pt.kind) {
        case 'heart':
        case 'broken': {
            c.globalAlpha = Math.min(1, a * 1.6);
            const spr = heartSprite(pt.kind === 'broken' ? 'dark' : pt.color, 2);
            blit(c, spr, pt.x, pt.y + 12, false, pt.size, pt.size);
            break;
        }
        case 'spark':
            c.globalAlpha = Math.min(1, a * 1.5);
            drawStar(c, Math.round(pt.x), Math.round(pt.y), Math.max(2, Math.round(pt.size * 1.2)), pt.color);
            break;
        case 'confetti': {
            c.globalAlpha = Math.min(1, a * 3);
            const flutter = Math.abs(Math.sin(pt.life * 0.25 + pt.rot));
            rect(c, pt.x, pt.y, 4 + flutter * 4, 6, pt.color);
            break;
        }
        case 'petal': {
            c.globalAlpha = Math.min(1, a * 2);
            const flutter = Math.sin(pt.life * 0.2 + pt.rot) > 0;
            rect(c, pt.x, pt.y, flutter ? 6 : 4, flutter ? 4 : 6, pt.color);
            break;
        }
        case 'firework':
            c.globalAlpha = Math.min(1, a * 1.8);
            rect(c, pt.x, pt.y, 4, 4, pt.color);
            rect(c, pt.x - pt.vx * 1.2, pt.y - pt.vy * 1.2, 2, 2, pt.color);
            break;
        case 'impact': {
            // explosão da bola de fogo: cresce rápido e some
            const im = impactImage();
            if (im) {
                const k = 0.6 + 0.6 * (1 - a);
                c.globalAlpha = Math.min(1, a * 1.6);
                blit(c, im, pt.x, pt.y + im.height * k / 2, false, k, k);
            }
            break;
        }
        case 'burst':
            c.globalAlpha = a;
            rect(c, pt.x - pt.size, pt.y - pt.size, pt.size * 2, pt.size * 2, pt.color);
            break;
        default:
            c.globalAlpha = a;
            rect(c, pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size, pt.color);
    }
    c.restore();
}

export function drawPopup(c, pp) {
    const a = Math.min(1, pp.life / 20);
    c.save();
    c.globalAlpha = a;
    drawOutlinedText(c, pp.text, pp.x, pp.y, Math.round(11 * Math.min(S.textScale, 1.5)), pp.color, OUTLINE);
    c.restore();
}

// Beijo/coração disparado pelo jogador
export function drawKiss(c, p, frame) {
    const pulse = 1 + Math.sin(frame * 0.4) * 0.15;
    drawGlow(c, p.x, p.y, 22, '#ff8fb1', 0.6);
    blit(c, heartSprite('pink', 2), p.x, p.y + 12, false, pulse, pulse);
}

// --- Bola de fogo do cartão (personagens/cartao): 3 quadros de voo + impacto ---
const FIRE_IMGS = [1, 2, 3].map(n => img('personagens/cartao/bola-fogo-' + n));
const FIRE_CROP = { x: 155, y: 329, w: 714, h: 365 };       // bola com cauda para a esquerda (imagem de 1024)
const FIRE_DRAW_W = 48;
const FIRE_CACHE = {};

function fireFrame(i) {
    const im = FIRE_IMGS[i];
    if (!im || !im.complete || im.naturalWidth === 0) return null;
    if (!FIRE_CACHE[i]) {
        FIRE_CACHE[i] = scaledCrop(im, FIRE_CROP, FIRE_DRAW_W, Math.round(FIRE_DRAW_W * FIRE_CROP.h / FIRE_CROP.w), 1024);
    }
    return FIRE_CACHE[i];
}

const IMPACT_IMG = img('personagens/cartao/bola-fogo-impacto');
const IMPACT_CROP = { x: 128, y: 131, w: 764, h: 761 };
const IMPACT_DRAW = 44;
let IMPACT_CANVAS = null;

export function impactImage() {
    if (!IMPACT_IMG.complete || IMPACT_IMG.naturalWidth === 0) return null;
    if (!IMPACT_CANVAS) IMPACT_CANVAS = scaledCrop(IMPACT_IMG, IMPACT_CROP, IMPACT_DRAW, IMPACT_DRAW, 1024);
    return IMPACT_CANVAS;
}

export function drawFireball(c, s, frame) {
    const im = fireFrame(Math.floor(frame / 4) % 3);
    if (!im) return;
    const dir = s.vx < 0 ? -1 : 1;
    drawGlow(c, s.x, s.y, 28, '#ff9a1f', 0.45);
    // a cabeça da bola fica no x do tiro e a cauda vai para trás
    blit(c, im, s.x - dir * 8, s.y + im.height / 2, s.vx < 0);
}

// --- Garrafa do convidado (personagens/convidado): voando e estourando em 3 quadros ---
const BOTTLE_FLY_IMG = img('personagens/convidado/flying-bottle');
const BOTTLE_BREAK_IMGS = [1, 2, 3].map(n => img('personagens/convidado/bottle-breaking-' + n));
const BOTTLE_FLY_CROP = { x: 523, y: 523, w: 1000, h: 1000 };    // imagem de 2048 px
const BOTTLE_FLY_SIZE = 25;
const BOTTLE_BREAK_CROP = { x: 184, y: 208, w: 640, h: 624 };    // imagens de 1024 px
const BOTTLE_BREAK_H = 32;
let BOTTLE_FLY_CANVAS = null;
const BOTTLE_BREAK_CANVAS = {};

export function bottleFlyCanvas() {
    if (!BOTTLE_FLY_IMG.complete || BOTTLE_FLY_IMG.naturalWidth === 0) return null;
    if (!BOTTLE_FLY_CANVAS) BOTTLE_FLY_CANVAS = scaledCrop(BOTTLE_FLY_IMG, BOTTLE_FLY_CROP, BOTTLE_FLY_SIZE, BOTTLE_FLY_SIZE, 2048);
    return BOTTLE_FLY_CANVAS;
}

export function bottleBreakCanvas(i) {
    const im = BOTTLE_BREAK_IMGS[i];
    if (!im || !im.complete || im.naturalWidth === 0) return null;
    if (!BOTTLE_BREAK_CANVAS[i]) {
        const th = BOTTLE_BREAK_H;
        BOTTLE_BREAK_CANVAS[i] = scaledCrop(im, BOTTLE_BREAK_CROP, Math.round(th * BOTTLE_BREAK_CROP.w / BOTTLE_BREAK_CROP.h), th, 1024);
    }
    return BOTTLE_BREAK_CANVAS[i];
}

// Garrafa arremessada: gira no ar
export function drawBottle(c, b) {
    const im = bottleFlyCanvas();
    if (!im) return;
    c.save();
    c.translate(Math.round(b.x), Math.round(b.y));
    c.rotate(b.rot);
    c.drawImage(im, -im.width / 2, -im.height / 2);
    c.restore();
}

// Garrafa estourando: 3 quadros curtos no ponto do impacto
export function drawBottleBursts(c, frame) {
    const bursts = S.bottleBursts;
    for (let i = bursts.length - 1; i >= 0; i--) {
        const bb = bursts[i];
        const k = Math.floor((frame - bb.born) / 5);
        if (k > 2) { bursts.splice(i, 1); continue; }
        const im = bottleBreakCanvas(k);
        if (im) c.drawImage(im, Math.round(bb.x - im.width / 2), Math.round(bb.y - im.height / 2));
    }
}
