/**
 * MARRY ME - Castelo do fim da fase (img/construcoes/Castelo-1 = porta fechada, Castelo-2 = porta aberta).
 */
import { blit, drawGlow } from '../core/utils';
import { heartSprite } from '../entities/items';
import { vegImage } from './vegetation';

export const CASTLE_DRAW_H = 380;

// cx = centro da porta, base = linha do chão
export function drawCastle(c, cx, base, frame, open) {
    const im = vegImage(open ? 'castelo-aberto' : 'castelo-fechado', CASTLE_DRAW_H)
        || vegImage('castelo-fechado', CASTLE_DRAW_H);
    if (!im) return;
    blit(c, im, cx, base + 2, false);
    if (open) {
        drawGlow(c, cx, base - 40, 80, '#ffe08a', 0.5 + Math.sin(frame * 0.1) * 0.15);
    }
    // fumaça de corações subindo da torre central
    const topY = base - im.height + 24;
    for (let k = 0; k < 6; k++) {
        const age = (frame * 0.7 + k * 32) % 192;
        const px = cx + Math.sin(age * 0.045 + k) * 22 + age * 0.3;
        const py = topY - age * 0.95;
        c.save();
        c.globalAlpha = Math.max(0, 1 - age / 192);
        blit(c, heartSprite('pink', 2), px, py + 8);
        c.restore();
    }
}
