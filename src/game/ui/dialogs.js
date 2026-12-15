/**
 * MARRY ME - Balões de fala e textos com contorno, desenhados no canvas do jogo.
 */
import { OUTLINE } from '../core/config';
import { S } from '../core/state';
import { rect } from '../core/utils';

const FONT = 'px "Press Start 2P", monospace';

export function drawBubble(c, text, cx, bottomY) {
    c.save();
    const sc = Math.min(S.textScale, 1.4);
    c.font = Math.round(9 * sc) + FONT;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const w = Math.ceil(c.measureText(text).width) + 16;
    const h = Math.round(22 * sc);
    const x = Math.round(cx - w / 2);
    const y = Math.round(bottomY - h - 8);
    rect(c, x - 2, y - 2, w + 4, h + 4, OUTLINE);
    rect(c, x, y, w, h, '#fffdf6');
    rect(c, cx - 5, y + h + 2, 10, 4, OUTLINE);
    rect(c, cx - 3, y + h + 6, 6, 3, OUTLINE);
    rect(c, cx - 3, y + h, 6, 4, '#fffdf6');
    rect(c, cx - 1, y + h + 4, 2, 2, '#fffdf6');
    c.fillStyle = '#2a1520';
    c.fillText(text, Math.round(cx), y + h / 2 + 1);
    c.restore();
}

export function wrapText(c, text, maxW) {
    const words = text.split(' ');
    const lines = [];
    let line = '';
    words.forEach(w => {
        const test = line ? line + ' ' + w : w;
        if (c.measureText(test).width > maxW && line) { lines.push(line); line = w; }
        else line = test;
    });
    if (line) lines.push(line);
    return lines;
}

// Balão de fala com várias linhas. O tamanho usa o texto completo,
// então o balão não muda enquanto o texto é digitado.
// opts: { name: 'VOCÊ', color: '#2f7fc4', frame: número do quadro }
export function drawSpeechBubble(c, fullText, typedCount, cx, bottomY, opts) {
    opts = opts || {};
    const accent = opts.color || '#c9184a';
    const sc = S.textScale;
    c.save();
    c.font = Math.round(10 * sc) + FONT;
    c.textAlign = 'left';
    c.textBaseline = 'top';
    const lines = wrapText(c, fullText, 190 * sc);
    const lineH = Math.round(17 * sc);
    let textW = 0;
    lines.forEach(l => { textW = Math.max(textW, c.measureText(l).width); });
    const w = Math.ceil(textW) + 28;
    const h = lines.length * lineH + 22;
    const bob = opts.frame ? Math.round(Math.sin(opts.frame * 0.07)) : 0;
    const x = Math.round(cx - w / 2);
    const y = Math.round(bottomY - h - 12 + bob);
    const fill = '#fffdf6';

    // sombra suave
    rect(c, x + 3, y + 4, w, h, 'rgba(26, 15, 31, 0.28)');
    // contorno e preenchimento com cantos cortados (pixel art)
    rect(c, x - 2, y + 2, w + 4, h - 4, OUTLINE);
    rect(c, x + 2, y - 2, w - 4, h + 4, OUTLINE);
    rect(c, x, y, w, h, OUTLINE);
    rect(c, x, y + 2, w, h - 4, fill);
    rect(c, x + 2, y, w - 4, h, fill);
    // faixa colorida no topo, com a cor de quem fala
    rect(c, x + 2, y, w - 4, 5, accent);
    rect(c, x + 2, y + 5, w - 4, 2, 'rgba(26, 15, 31, 0.12)');
    // rabinho apontando para quem fala
    rect(c, cx - 7, y + h - 2, 14, 4, OUTLINE);
    rect(c, cx - 5, y + h + 2, 10, 4, OUTLINE);
    rect(c, cx - 3, y + h + 6, 6, 3, OUTLINE);
    rect(c, cx - 5, y + h - 2, 10, 4, fill);
    rect(c, cx - 3, y + h + 2, 6, 3, fill);
    rect(c, cx - 1, y + h + 5, 2, 2, fill);

    // texto
    c.fillStyle = '#2a1520';
    let left = typedCount;
    lines.forEach((ln, i) => {
        const part = ln.slice(0, Math.max(0, left));
        left -= ln.length + 1;
        c.fillText(part, x + 14, y + 13 + i * lineH);
    });

    // marcador piscando quando a fala termina
    if (opts.frame && typedCount >= fullText.length && Math.floor(opts.frame / 14) % 2 === 0) {
        rect(c, x + w - 18, y + h - 12, 8, 2, accent);
        rect(c, x + w - 16, y + h - 10, 4, 2, accent);
        rect(c, x + w - 15, y + h - 8, 2, 2, accent);
    }

    // etiqueta com o nome de quem fala
    if (opts.name) {
        c.font = Math.round(8 * sc) + FONT;
        const tw = Math.ceil(c.measureText(opts.name).width) + 14;
        const th = Math.round(14 * sc);
        const tx = x + 8;
        const ty = y - th + 1;
        rect(c, tx - 2, ty - 2, tw + 4, th + 4, OUTLINE);
        rect(c, tx, ty, tw, th, accent);
        rect(c, tx, ty, tw, 2, 'rgba(255, 255, 255, 0.3)');
        c.fillStyle = '#ffffff';
        c.fillText(opts.name, tx + 7, ty + Math.round((th - 8 * sc) / 2) + 1);
    }
    c.restore();
}

export function drawOutlinedText(c, text, x, y, size, fill, stroke) {
    c.save();
    c.font = size + FONT;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 6;
    c.lineJoin = 'round';
    c.strokeStyle = stroke;
    c.strokeText(text, x, y);
    c.fillStyle = fill;
    c.fillText(text, x, y);
    c.restore();
}
