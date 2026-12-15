/**
 * MARRY ME - Vilões: definições (ENEMY_DEFS), quadros em imagem e desenho.
 */
import { img } from '../assets/images';
import { blit, drawGlow, drawStar, rect, scaledCrop } from '../core/utils';
import { createCanvas } from '../skia/canvas2d';
import { drawBubble } from '../ui/dialogs';

export const ENEMY_DEFS = {
    boleto:  { w: 44, h: 46, hp: 1, speed: 1.8, score: 200, lines: ['PAGUE ATÉ HOJE!', 'VENCEU ONTEM!', 'JUROS ALTOS!'] },
    cartao:  { w: 56, h: 46, hp: 1, speed: 1.5, score: 300, lines: ['LIMITE ESTOURADO!', 'PAGA EM 12X?', 'JUROS DE 15%!', 'SEM LIMITE, AMOR?'] },
    convidado: { w: 44, h: 56, hp: 2, speed: 1.2, score: 500, lines: ['EU NÃO TÔ BÊBADO!', 'TÁ ABERTO O BAR?', 'VIVA OS NOIVOS... HIC!', 'MAIS UM BRINDE!'] },
    chefe:   { w: 44, h: 62, hp: 2, speed: 1.3, score: 500, lines: ['PRECISO PRA ONTEM!', 'REUNIÃO AGORA!', 'SEM FOLGA!', 'VOU TE CHAMAR NO TEAMS'] },
    parente: { w: 40, h: 56, hp: 1, speed: 1.6, score: 300, lines: [
        'QUANDO É O CASAMENTO?', 'E OS FILHOS?', 'TÁ MAGRINHA!',
        'VAI CONVIDAR SEU PRIMO?', 'JÁ ESCOLHEU O BUFÊ?', 'EU NÃO FUI CONVIDADA?',
        'QUEM É ESSE NAMORADO?', 'VAI SER NA IGREJA, NÉ?', 'NO MEU TEMPO ERA DIFERENTE!'
    ] }
};

// Vilões em imagem. files = quadros; crop = área útil comum a todos (medida em imagens de largura ref);
// drawH = altura no jogo; facesRight = para qual lado o desenho olha.
// Quadros de caminhada: passo, meio passo, passo (ordem 1 -> 2 -> 3 -> 2). O cartão tem mais 2 de carga
// (índices 3 e 4) e o convidado mais 2 de arremesso (índices 3 e 4).
const ENEMY_ART = {
    chefe:   { files: [1, 2, 3].map(n => 'personagens/chefe/chefe-frame-' + n),
               crop: { x: 48, y: 16, w: 764, h: 834 },  drawH: 68, ref: 870, facesRight: true },
    parente: { files: [1, 2, 3].map(n => 'personagens/tia/tia-frame-' + n),
               crop: { x: 190, y: 26, w: 504, h: 850 }, drawH: 64, ref: 897, facesRight: true },
    boleto:  { files: [1, 2, 3].map(n => 'personagens/boleto/boleto-frame-' + n),
               crop: { x: 48, y: 18, w: 750, h: 816 },  drawH: 55, ref: 849, facesRight: true },
    cartao:  { files: [1, 2, 3, 4, 5].map(n => 'personagens/cartao/cartao-frame-' + n),
               crop: { x: 250, y: 552, w: 1544, h: 1115 }, drawH: 50, ref: 2048, facesRight: true },
    convidado: { files: ['walk-1', 'walk-2', 'walk-3', 'windup-1', 'windup-2'].map(n => 'personagens/convidado/' + n),
               crop: { x: 0, y: 108, w: 1000, h: 896 }, drawH: 64, ref: 1024, facesRight: true }
};

const WALK_SEQ = [0, 1, 2, 1];

Object.values(ENEMY_ART).forEach(a => {
    a.imgs = a.files.map(f => img(f));
    a.cache = {};
});

function enemyFrame(type, i) {
    const a = ENEMY_ART[type];
    if (!a) return null;
    const im = a.imgs[i];
    if (!im || !im.complete || im.naturalWidth === 0) return null;
    if (!a.cache[i]) {
        const th = a.drawH;
        a.cache[i] = scaledCrop(im, a.crop, Math.round(th * a.crop.w / a.crop.h), th, a.ref);
    }
    return a.cache[i];
}

export function warmEnemies() {
    Object.keys(ENEMY_ART).forEach(t => ENEMY_ART[t].imgs.forEach((_, i) => enemyFrame(t, i)));
}

// Só prepara as imagens dos vilões que a fase usa
export function warmEnemyTypes(types) {
    types.forEach(t => { if (ENEMY_ART[t]) ENEMY_ART[t].imgs.forEach((_, i) => enemyFrame(t, i)); });
}

const ICE_CACHE = new WeakMap();

// Cópia do sprite com cor de gelo: azul claro quase branco, com reflexos
function iceVersion(im) {
    if (!im || !im.width) return im;
    let t = ICE_CACHE.get(im);
    if (t) return t;
    t = createCanvas(im.width, im.height);
    t.pad = im.pad || 0;   // blit usa spr.pad
    const g = t.getContext('2d');
    g.drawImage(im, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(200, 238, 255, 0.5)';
    g.fillRect(0, 0, t.width, t.height);
    // faixas de brilho em diagonal
    g.fillStyle = 'rgba(255, 255, 255, 0.22)';
    for (let i = -t.height; i < t.width; i += 14) {
        g.beginPath();
        g.moveTo(i, 0); g.lineTo(i + 4, 0); g.lineTo(i + 4 + t.height, t.height); g.lineTo(i + t.height, t.height);
        g.fill();
    }
    ICE_CACHE.set(im, t);
    return t;
}

export function drawEnemy(c, e, frame, showBubble) {
    // o convidado bêbado cambaleia de um lado para o outro (só no desenho)
    const sway = (e.type === 'convidado' && e.deadT <= 0 && !e.frozen) ? Math.sin(frame * 0.16 + e.x * 0.05) * 3 : 0;
    const cx = e.x + e.w / 2 + sway;
    const bottom = e.y + e.h;
    let sx = 1, sy = 1;
    if (e.deadT > 0) { sy = Math.max(0.12, e.deadT / 28); sx = 1.25; }

    if (e.deadT <= 0) {
        c.fillStyle = 'rgba(0,0,0,0.25)';
        c.fillRect(Math.round(e.x + 2), Math.round(bottom - 2), e.w - 4, 4);
    }
    c.save();
    if (e.flash > 0 && Math.floor(frame / 3) % 2) c.globalAlpha = 0.4;
    let topPad = e.h;
    const iceOn = e.frozen && e.alive && e.deadT <= 0;
    const step = Math.floor(frame / 9 + e.x * 0.01);
    const a = ENEMY_ART[e.type];
    let idx = WALK_SEQ[step % WALK_SEQ.length];
    if (e.type === 'cartao') {
        // carregando o tiro: alterna os dois quadros de carga; senão, caminha
        if (e.charge > 0) idx = 3 + (Math.floor(frame / 5) % 2);
    } else if (e.type === 'convidado') {
        // levantando a garrafa (quadro 4) e, no fim da carga e logo depois do arremesso, o braço esticado (quadro 5)
        if (e.charge > 10) idx = 3;
        else if (e.charge > 0 || e.cool > 140) idx = 4;
    }
    const im = enemyFrame(e.type, idx);
    if (im) {
        const faceFlip = a.facesRight ? e.vx < 0 : e.vx > 0;
        blit(c, iceOn ? iceVersion(im) : im, cx, bottom, faceFlip, sx, sy);
        topPad = im.height;
    }
    if (e.type === 'convidado' && e.charge > 0 && e.deadT <= 0 && Math.floor(frame / 4) % 2) {
        rect(c, cx - 2, bottom - topPad - 24, 4, 10, '#ffb347');
        rect(c, cx - 2, bottom - topPad - 10, 4, 4, '#ffb347');
    }
    // cartão carregando: brilho de fogo na frente e aviso piscando
    if (e.type === 'cartao' && e.charge > 0 && e.deadT <= 0) {
        const dir = e.vx > 0 ? 1 : -1;
        drawGlow(c, cx + dir * (e.w / 2 + 2), e.y + e.h * 0.45, 30, '#ff9a1f', 0.45 + 0.35 * Math.sin(frame * 0.5));
        if (Math.floor(frame / 4) % 2) {
            rect(c, cx + 14, bottom - e.h - 22, 4, 10, '#ff3030');
            rect(c, cx + 14, bottom - e.h - 8, 4, 4, '#ff3030');
        }
    }
    c.restore();
    // vilão congelado pela câmera: aura gelada, cristais e brilhos
    if (iceOn) {
        const top = bottom - topPad;
        drawGlow(c, cx, e.y + e.h / 2, 50, '#a8e6ff', 0.4);
        if (Math.floor(frame / 10) % 2) drawStar(c, cx - 14, top + 10, 4, '#ffffff');
        if (Math.floor(frame / 10 + 1) % 2) drawStar(c, cx + 16, top + 26, 3, '#dff6ff');
    }
    if (showBubble && e.deadT <= 0 && !e.frozen) drawBubble(c, e.line, cx, bottom - topPad - 12);
}
