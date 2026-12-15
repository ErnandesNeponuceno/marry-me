/**
 * MARRY ME - Noivo, jogadora, noiva 2 e noivo 2: quadros em imagem e animações.
 */
import { img } from '../assets/images';
import { S } from '../core/state';
import { blit, drawGlow, rect, scaledCrop } from '../core/utils';
import { LEVELS } from '../levels';

// Quanto tempo (em quadros do jogo) cada imagem da corrida fica na tela:
// passo largo, meio passo, passo largo, meio passo.
const RUN_DURATIONS = [3, 4, 3, 4];

function runStepIndex(runCycle) {
    const total = RUN_DURATIONS.reduce((a, b) => a + b, 0);
    let t = (runCycle / 0.28) % total; // runCycle avança 0.28 por quadro de corrida
    for (let i = 0; i < RUN_DURATIONS.length; i++) {
        if (t < RUN_DURATIONS[i]) return i;
        t -= RUN_DURATIONS[i];
    }
    return 0;
}

// Recorte em fração da imagem (os quadros têm tamanhos diferentes, mas as mesmas proporções)
function cropFrame(cache, list, i, n, th) {
    const im = list[i];
    if (!im || !im.complete || im.naturalWidth === 0) return null;
    if (!cache[i]) {
        const crop = {
            x: Math.round(n.x * im.naturalWidth), y: Math.round(n.y * im.naturalHeight),
            w: Math.round(n.w * im.naturalWidth), h: Math.round(n.h * im.naturalHeight)
        };
        cache[i] = scaledCrop(im, crop, Math.round(th * n.w / n.h), th);
    }
    return cache[i];
}

// --- Noivo (img/personagens/noivo): 12 quadros + meia passada (2b) + segundo quadro parado (0) ---
// 1 parado | 2-4 correndo | 5-6 pulando | 7 poder | 8 dano | 9 feliz | 10 pedido | 11-12 comemorando
const NOIVO_IMGS = [];

for (let i = 1; i <= 12; i++) NOIVO_IMGS.push(img('personagens/noivo/noivo-frame-' + i));

// índice 12: meia passada extra da corrida (noivo-frame-2b); índice 13: noivo-frame-0, para respirar
['noivo-frame-2b', 'noivo-frame-0'].forEach(n => NOIVO_IMGS.push(img('personagens/noivo/' + n)));

export const NOIVO_NCROP = { x: 0.047, y: 0.10, w: 0.906, h: 0.84 };

export const NOIVO_DRAW_H = 63;

const NOIVO_FACES_RIGHT = true;       // se ele andar de costas, troque para false

// passo largo (2) -> meio passo (3) -> passo largo (4) -> meio passo (2b)
const NOIVO_RUN_SEQ = [1, 2, 3, 12];

const NOIVO_CACHE = {};

// --- Noivo de terno (personagens/noivo-terno, fase 5): os mesmos quadros do noivo, na mesma ordem dos índices acima ---
// Índice do quadro do jogo -> número do arquivo noivo-terno-N:
//  0 parado | 1 passo largo | 2 meio passo | 3 passo largo | 4 pulando | 5 caindo | 6 poder (beijo) | 7 dano
//  8 feliz | 9 pose da aliança (no lugar do pedido) | 10 comemorando (no ar) | 11 comemorando (pousando) | 12 meio passo | 13 parado 2
const NOIVO_TERNO_FILES = [1, 3, 5, 6, 7, 8, 9, 10, 12, 13, 11, 14, 4, 2];

const NOIVO_TERNO_IMGS = NOIVO_TERNO_FILES.map(n => img('personagens/noivo-terno/noivo-terno-' + n));

// um pouco mais de altura no recorte (a cabeça e a pose da aliança passam do recorte do noivo normal)
const NOIVO_TERNO_NCROP = { x: 0.047, y: 0.085, w: 0.906, h: 0.87 };

const NOIVO_TERNO_DRAW_H = 65;      // mesma escala do noivo normal (63 px para 84% da imagem)

const NOIVO_TERNO_CACHE = {};

function noivoTernoFrame(i) {
    return cropFrame(NOIVO_TERNO_CACHE, NOIVO_TERNO_IMGS, i, NOIVO_TERNO_NCROP, NOIVO_TERNO_DRAW_H);
}

// Esta fase usa o noivo/a noiva de terno? (campo suitedPlayer nos dados da fase)
function playerSuited() {
    return !!(LEVELS[S.currentPhase] && LEVELS[S.currentPhase].suitedPlayer);
}

export function noivoFrame(i, suit) {
    if (suit) return noivoTernoFrame(i);
    return cropFrame(NOIVO_CACHE, NOIVO_IMGS, i, NOIVO_NCROP, NOIVO_DRAW_H);
}

function noivoPickFrame(p, pose, expr, frame) {
    if (pose === 'kneel' || pose === 'ring') return 9;
    if (pose === 'happy') return (p.hop || 0) > 5 ? 10 : 11;
    if (expr === 'hurt') return 7;
    if (p.castTimer > 0) return 6;
    if (pose === 'jump') return p.vy < 0 ? 4 : 5;
    if (pose === 'run') return NOIVO_RUN_SEQ[runStepIndex(p.runCycle)];
    if (p.emoteTimer > 0) return 8;
    return Math.floor(frame / 26) % 2 ? 0 : 13; // respirando: noivo-frame-0 e noivo-frame-1
}

// --- Jogadora (noiva que faz o pedido, img/personagens/noiva): 13 quadros + meia passada (3b) ---
// 1-2 parada | 3-5 correndo | 6-7 pulando | 8 poder | 9 dano | 10 feliz | 11 pedido | 12-13 comemorando
const JOG_IMGS = [];

for (let i = 1; i <= 13; i++) JOG_IMGS.push(img('personagens/noiva/noiva-frame-' + i));

JOG_IMGS.push(img('personagens/noiva/noiva-frame-3b'));   // índice 13

const JOG_NCROP = { x: 0.04, y: 0.12, w: 0.92, h: 0.825 };

export const JOG_DRAW_H = 64;

const JOG_FACES_RIGHT = true;         // se ela andar de costas, troque para false

// passo largo (3) -> meio passo (4) -> passo largo (5) -> meio passo (3b)
const JOG_RUN_SEQ = [2, 3, 4, 13];

const JOG_CACHE = {};

// --- Noiva de terno branco (personagens/noiva-terno, fase 5): mesmos quadros e ordem do noivo de terno ---
// Índice do quadro da jogadora (0-12 = noiva-frame-1..13, 13 = meia passada 3b) -> número do arquivo noiva-terno-N
const NOIVA_TERNO_FILES = [1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 13, 11, 14, 4];

const NOIVA_TERNO_IMGS = NOIVA_TERNO_FILES.map(n => img('personagens/noiva-terno/noiva-terno-' + n));

// mesma escala da jogadora normal (64 px para 82,5% da imagem)
const NOIVA_TERNO_NCROP = { x: 0.04, y: 0.10, w: 0.92, h: 0.85 };

const NOIVA_TERNO_DRAW_H = 66;

const NOIVA_TERNO_CACHE = {};

export function jogadoraFrame(i, suit) {
    if (suit) return cropFrame(NOIVA_TERNO_CACHE, NOIVA_TERNO_IMGS, i, NOIVA_TERNO_NCROP, NOIVA_TERNO_DRAW_H);
    return cropFrame(JOG_CACHE, JOG_IMGS, i, JOG_NCROP, JOG_DRAW_H);
}

function jogadoraPickFrame(p, pose, expr, frame) {
    if (pose === 'kneel' || pose === 'ring') return 10;
    if (pose === 'happy') return (p.hop || 0) > 5 ? 11 : 12;
    if (expr === 'hurt') return 8;
    if (p.castTimer > 0) return 7;
    if (pose === 'jump') return p.vy < 0 ? 5 : 6;
    if (pose === 'run') return JOG_RUN_SEQ[runStepIndex(p.runCycle)];
    if (p.emoteTimer > 0) return 9;
    return Math.floor(frame / 26) % 2; // respirando: quadros 1 e 2
}

// --- Noiva 2 (quem recebe o pedido, img/personagens/noiva2): 13 quadros ---
// 1-2 parada | 3-6 correndo | 7-8 pulando | 9 encantada | 10 surpresa | 11 piscadinha | 12-13 comemorando
const NOIVA2_IMGS = [];

for (let i = 1; i <= 13; i++) NOIVA2_IMGS.push(img('personagens/noiva2/noiva2-frame-' + i));

const NOIVA2_FACES_RIGHT = true;

const NOIVA2_RUN_SEQ = [2, 3, 4, 5];

const NOIVA2_CACHE = {};

export function noiva2Frame(i) {
    return cropFrame(NOIVA2_CACHE, NOIVA2_IMGS, i, NOIVO_NCROP, NOIVO_DRAW_H); // mesmo recorte e escala do noivo
}

function noiva2PickFrame(b, pose, expr, frame) {
    if (pose === 'happy') return (b.hop || 0) > 5 ? 11 : 12;
    if (expr === 'surprised') return 9;
    if (expr === 'blush' || expr === 'joy') return 8;
    if (pose === 'jump') return b.vy < 0 ? 6 : 7;
    if (pose === 'run') return NOIVA2_RUN_SEQ[runStepIndex(b.runCycle * 0.56)];
    if (expr === 'wink') return 10;
    return Math.floor(frame / 26) % 2;
}

// --- Noivo 2 (quem recebe o pedido no casal gay, img/personagens/noivo-2): mesma ordem da noiva 2 ---
const NOIVO2_IMGS = [];

for (let i = 1; i <= 13; i++) NOIVO2_IMGS.push(img('personagens/noivo-2/noivo2-frame-' + i));

const NOIVO2_FACES_RIGHT = true;

const NOIVO2_CACHE = {};

export function noivo2Frame(i) {
    return cropFrame(NOIVO2_CACHE, NOIVO2_IMGS, i, JOG_NCROP, JOG_DRAW_H); // mesma escala da jogadora
}

// Quadro de imagem do parceiro(a), conforme o gênero (null se ainda não carregou)
function partnerImage(b, idx) {
    return b.gender === 'female' ? noiva2Frame(idx) : noivo2Frame(idx);
}

// Altura do desenho do parceiro(a) (0 se a imagem não carregou)
export function partnerImageHeight(b) {
    const im = partnerImage(b, 0);
    return im ? im.height : 0;
}

// Altura do desenho de quem faz o pedido (0 se a imagem não carregou)
export function proposerImageHeight(p) {
    const suit = playerSuited();
    if (p.gender === 'male') return noivoFrame(0, suit) ? (suit ? NOIVO_TERNO_DRAW_H : NOIVO_DRAW_H) : 0;
    return jogadoraFrame(0, suit) ? (suit ? NOIVA_TERNO_DRAW_H : JOG_DRAW_H) : 0;
}

// Prepara (reduz e guarda) todos os quadros, para o primeiro desenho não travar
export function warmCharacters() {
    NOIVO_IMGS.forEach((_, i) => noivoFrame(i, false));
    JOG_IMGS.forEach((_, i) => jogadoraFrame(i, false));
    NOIVA2_IMGS.forEach((_, i) => noiva2Frame(i));
    NOIVO2_IMGS.forEach((_, i) => noivo2Frame(i));
    if (playerSuited()) {
        NOIVO_TERNO_IMGS.forEach((_, i) => noivoFrame(i, true));
        NOIVA_TERNO_IMGS.forEach((_, i) => jogadoraFrame(i, true));
    }
}

// Quem faz o pedido
export function drawProposer(c, p, frame) {
    let pose = p.pose;
    if (!pose) pose = !p.grounded ? 'jump' : (Math.abs(p.vx) > 0.5 ? 'run' : 'idle');

    // sombra
    if (p.grounded) {
        c.fillStyle = 'rgba(0,0,0,0.25)';
        c.fillRect(Math.round(p.x + 4), Math.round(p.y + p.h - 2), p.w - 8, 4);
    }
    // aura do buquê
    if (p.power > 0) {
        const a = p.power < 90 ? (Math.floor(frame / 5) % 2 ? 0.2 : 0.6) : 0.6;
        drawGlow(c, p.x + p.w / 2, p.y + p.h / 2, 60, '#ffb3d1', a);
        for (let i = 0; i < 6; i++) {
            const ang = frame * 0.08 + i * (Math.PI * 2 / 6);
            const px = p.x + p.w / 2 + Math.cos(ang) * 34;
            const py = p.y + p.h / 2 + Math.sin(ang) * 36;
            rect(c, px - 3, py - 2, 6, 5, i % 2 ? '#ff8fb1' : '#ffffff');
        }
    }
    let alpha = 1;
    if (p.invulnTimer > 0 && !(p.power > 0) && Math.floor(frame / 4) % 2) alpha = 0.35;

    let expr = 'normal';
    if (p.expr) expr = p.expr;
    else if (p.invulnTimer > 50 && !(p.power > 0)) expr = 'hurt';
    else if (p.emoteTimer > 0) expr = 'happy';

    const male = p.gender === 'male';
    const suit = playerSuited();
    const im = male ? noivoFrame(noivoPickFrame(p, pose, expr, frame), suit)
        : jogadoraFrame(jogadoraPickFrame(p, pose, expr, frame), suit);
    if (!im) return;
    let bob = 0;
    // corpo desce nos passos largos e sobe no meio passo, como numa corrida de verdade
    if (pose === 'run' && runStepIndex(p.runCycle) % 2 === 0) bob = -2;
    const facesRight = male ? NOIVO_FACES_RIGHT : JOG_FACES_RIGHT;
    const flip = facesRight ? p.facing < 0 : p.facing > 0;
    c.save();
    c.globalAlpha = alpha;
    blit(c, im, p.x + p.w / 2, p.y - (p.hop || 0) + p.h + 1 - bob, flip);
    c.restore();
}

// Quem recebe o pedido: noiva 2 ou noivo 2
export function drawPartner(c, b, frame) {
    const female = b.gender === 'female';
    if (b.grounded) {
        c.fillStyle = 'rgba(0,0,0,0.25)';
        c.fillRect(Math.round(b.x + 4), Math.round(b.y + b.h - 2), b.w - 8, 4);
    }
    const pose = b.pose || (!b.grounded ? 'jump' : (Math.abs(b.vx) > 0.5 ? 'run' : 'idle'));
    let expr = b.expr || 'normal';
    if (!b.expr) {
        if (b.speechTimer > 0 && b.charmed) expr = 'blush';
        else if (frame % 260 < 22) expr = 'wink';
    }
    const yOff = b.hop || 0;
    const im = partnerImage(b, noiva2PickFrame(b, pose, expr, frame));
    if (!im) return;
    let bob = 0;
    if (pose === 'run' && runStepIndex(b.runCycle * 0.56) % 2 === 0) bob = -2; // desce no passo largo
    const facesRight = female ? NOIVA2_FACES_RIGHT : NOIVO2_FACES_RIGHT;
    const flip = facesRight ? b.facing < 0 : b.facing > 0;
    blit(c, im, b.x + b.w / 2, b.y - yOff + b.h + 1 - bob, flip);
}
