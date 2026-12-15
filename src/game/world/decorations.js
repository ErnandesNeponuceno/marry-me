/**
 * MARRY ME - Peças de cenário desenhadas por código: postes com luzinhas e balões de coração.
 */
import { blit, drawGlow, rect } from '../core/utils';
import { heartSprite } from '../entities/items';

export function drawBuntingPost(c, x, base, span, frame) {
    rect(c, x - 3, base - 130, 6, 130, '#8a6a4a');
    rect(c, x - 5, base - 134, 10, 8, '#ffd166');
    // varal ligando este poste ao próximo
    const sag = 14 + span * 0.04;
    const ropeY = (t) => base - 124 + Math.sin(t * Math.PI) * sag;
    const steps = Math.ceil(span / 6);
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        rect(c, x + t * span, ropeY(t), 7, 2, '#6b4a3a');
    }
    // luzinhas amarelas piscando em ondas
    const bulbs = Math.max(4, Math.floor(span / 22));
    for (let i = 1; i < bulbs; i++) {
        const t = i / bulbs;
        const bx = Math.round(x + t * span - 3);
        const by = Math.round(ropeY(t) + 2);
        const on = Math.sin(frame * 0.09 + i * 1.3) > -0.3;
        rect(c, bx + 2, by, 2, 2, '#6b4a3a');
        if (on) {
            drawGlow(c, bx + 3, by + 6, 12, '#fff0a0', 0.5);
            rect(c, bx, by + 2, 6, 7, '#ffd84a');
            rect(c, bx + 1, by + 3, 2, 3, '#fffbe0');
        } else {
            rect(c, bx, by + 2, 6, 7, '#a88a2e');
        }
    }
}

export function drawBalloon(c, x, y, name, frame, ph) {
    const bob = Math.sin(frame * 0.03 + ph) * 8;
    const by = y + bob;
    // Apagados, para ficarem claramente como parte do cenário
    c.save();
    c.globalAlpha = 0.38;
    rect(c, x, by + 30, 2, 70, 'rgba(90,60,70,0.55)');
    blit(c, heartSprite(name, 4), x + 1, by + 30);
    c.restore();
}
