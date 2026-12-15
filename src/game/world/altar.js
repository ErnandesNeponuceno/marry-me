/**
 * MARRY ME - Altar de casamento e padre (fase 5).
 * O altar toma o lugar do castelo no fim da fase (altar: true nos dados da fase).
 */
import { img } from '../assets/images';
import { S } from '../core/state';
import { drawGlow, scaledCrop } from '../core/utils';
import { proposalScript, proposalYes } from '../scenes/finale';

// --- Altar (construcoes/altar-1 e altar-2) e padre (personagens/padre/padre-1 a 6) em imagem ---
const ALTAR_IMGS = [1, 2].map(n => img('construcoes/altar-' + n));

// imagens de 1024 px; o recorte cobre as duas (a 2 tem faíscas e pétalas a mais). O altar fica centrado em x=512,
// com a base dos degraus em y=972.
const ALTAR_CROP = { x: 40, y: 36, w: 944, h: 950 };

const ALTAR_PIVOT_X = 512;

const ALTAR_BASE_Y = 972;

const ALTAR_SCALE = 0.198;       // o altar (908 px de altura) fica com uns 180 px no jogo

const PRIEST_IMGS = [1, 2, 3, 4, 5, 6].map(n => img('personagens/padre/padre-' + n));

// 1-2 parado (respirando) | 3-4 falando | 5 abençoando | 6 comemorando
const PRIEST_CROP = { x: 160, y: 96, w: 720, h: 850 };

const PRIEST_PIVOT_X = 512;

const PRIEST_BASE_Y = 930;

const PRIEST_SCALE = 0.082;      // uns 66 px de altura no jogo (a mesma escala dos noivos)

const ALTAR_CACHE = {};

function altarImage(i) {
    const im = ALTAR_IMGS[i];
    if (!im || !im.complete || im.naturalWidth === 0) return null;
    const key = 'altar' + i;
    if (!ALTAR_CACHE[key]) {
        ALTAR_CACHE[key] = scaledCrop(im, ALTAR_CROP, Math.round(ALTAR_CROP.w * ALTAR_SCALE), Math.round(ALTAR_CROP.h * ALTAR_SCALE), 1024);
    }
    return ALTAR_CACHE[key];
}

function priestImage(i) {
    const im = PRIEST_IMGS[i];
    if (!im || !im.complete || im.naturalWidth === 0) return null;
    const key = 'padre' + i;
    if (!ALTAR_CACHE[key]) {
        ALTAR_CACHE[key] = scaledCrop(im, PRIEST_CROP, Math.round(PRIEST_CROP.w * PRIEST_SCALE), Math.round(PRIEST_CROP.h * PRIEST_SCALE), 1024);
    }
    return ALTAR_CACHE[key];
}

// Deixa prontas as imagens do altar e do padre
export function warmAltar() {
    [0, 1].forEach(altarImage);
    [0, 1, 2, 3, 4, 5].forEach(priestImage);
}

// cx = centro do altar (o mesmo ponto onde ficava a porta do castelo), base = linha do chão
export function drawAltar(c, cx, base, frame, joy) {
    const altar = altarImage(joy ? 1 : 0);
    if (!altar) return;
    if (joy) drawGlow(c, cx, base - 96, 156, '#fff3b8', 0.45 + Math.sin(frame * 0.12) * 0.1);
    c.drawImage(altar, Math.round(cx - (ALTAR_PIVOT_X - ALTAR_CROP.x) * ALTAR_SCALE), Math.round(base - (ALTAR_BASE_Y - ALTAR_CROP.y) * ALTAR_SCALE));
}

// mode: 'idle' | 'talk' (mexe a boca) | 'bless' (abençoa) | 'cheer' (braços para cima)
export function drawPriest(c, cx, bottom, frame, mode) {
    const pi = mode === 'cheer' ? 5 : (mode === 'bless' ? 4 : (mode === 'talk' ? 2 + (Math.floor(frame / 6) % 2) : Math.floor(frame / 30) % 2));
    const pimg = priestImage(pi);
    if (!pimg) return;
    c.drawImage(pimg, Math.round(cx - (PRIEST_PIVOT_X - PRIEST_CROP.x) * PRIEST_SCALE), Math.round(bottom - (PRIEST_BASE_Y - PRIEST_CROP.y) * PRIEST_SCALE));
}

// O que o padre está fazendo agora (usado no desenho)
export function priestMode() {
    if (S.gameState === 'WIN' || (S.gameState === 'PROPOSAL' && S.proposalTimer >= proposalYes())) return 'cheer';
    if (S.gameState === 'PROPOSAL') {
        let line = null;
        proposalScript().forEach(s => { if (S.proposalTimer >= s.t) line = s; });
        if (line && line.who === 'PADRE' && S.proposalTimer - line.t < 170) return 'talk';
        if (line && (line.who === 'VOCÊ' || line.who === 'AMOR')) return 'bless';   // ele abençoa enquanto os dois dizem sim
    }
    return 'idle';
}
