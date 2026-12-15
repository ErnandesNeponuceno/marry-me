/**
 * MARRY ME - Dados do HUD e fim de fase, enviados para a interface (React Native).
 *
 * O jogo não mexe na tela de interface diretamente: ele avisa (S.emit) e a tela decide como mostrar.
 * O HUD só é avisado quando algum número muda, para não redesenhar a interface a cada quadro.
 */
import { LEVEL_LENGTH, POWER_DURATION } from './config';
import { S } from './state';

let last = '';

export function updateHUD(force) {
    const p = S.player;
    const progress = Math.min(100, Math.max(0, (p.x / (LEVEL_LENGTH - 300)) * 100));
    const hud = {
        rings: p.rings,
        score: p.score,
        lives: p.lives,
        progress: Math.round(progress),
        power: p.power > 0 ? Math.ceil((p.power / POWER_DURATION) * 50) / 50 : 0,
        visible: S.gameState === 'PLAYING'
    };
    const key = JSON.stringify(hud);
    if (!force && key === last) return;
    last = key;
    S.emit('hud', hud);
}

export function addScore(points, x, y, text, color) {
    S.player.score += points;
    S.popups.push({ x, y, text: text || ('+' + points), color: color || '#ffd166', life: 50, maxLife: 50 });
}

// Fim da fase: vitória (com bônus de 1.000 pontos por vida) ou derrota
export function endGame(won, message = '') {
    if (won) {
        S.gameState = 'WIN';
        const bonus = S.player.lives * 1000;
        S.player.score += bonus;
        updateHUD(true);
        S.emit('end', { won: true, phase: S.currentPhase, rings: S.player.rings, bonus, score: S.player.score, lives: S.player.lives });
    } else {
        S.gameState = 'GAMEOVER';
        updateHUD(true);
        S.emit('end', { won: false, phase: S.currentPhase, message });
    }
}
