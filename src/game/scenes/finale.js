/**
 * MARRY ME - Cena final da fase (na fase 1, o pedido de casamento).
 */
import { playSound } from '../core/audio';
import { GROUND_Y, LEVEL_LENGTH, height, width } from '../core/config';
import { endGame, updateHUD } from '../core/hud';
import { S } from '../core/state';
import { easeOut } from '../core/utils';
import { spawnConfetti, spawnFirework, spawnParticles, updateParticles } from '../entities/particles';
import { LEVELS } from '../levels';
import { drawOutlinedText } from '../ui/dialogs';

export function proposalScript() { return LEVELS[S.currentPhase].finale.script; }

// Texto de uma fala. Pode ser um texto fixo ou uma função (genero, casal) => texto, para concordar
// com o gênero de quem faz o pedido ('male' ou 'female'), por exemplo "pronto" e "pronta".
export function lineText(line) {
    return typeof line.text === 'function' ? line.text(S.player.gender, S.selectedCouple) : line.text;
}

const PROPOSAL_KNEEL = 100;

// O "SIM!" acontece na hora da última fala do roteiro da fase; a cena termina 250 quadros depois.
export function proposalYes() {
    const s = proposalScript();
    return s[s.length - 1].t;
}

export function proposalEnd() { return proposalYes() + 250; }

export function startProposal() {
    const { player, bride } = S;
    S.gameState = 'PROPOSAL';
    S.proposalTimer = 0;
    player.vx = 0;
    bride.vx = 0;
    bride.vy = 0;
    bride.facing = -1;
    bride.pose = 'idle';
    bride.speechText = '';
    player.x = Math.max(0, bride.x - 64);
    player.y = bride.y;
    player.vy = 0;
    player.facing = 1;
    player.pose = 'idle';
    player.power = 0;
    S.projectiles = [];
    updateHUD();
    spawnParticles(bride.x + 19, bride.y - 10, 'red', 10, 'heart', { speed: 5, g: -0.02 });
}

// Toque na tela durante a cena: pula para o fim
export function skipProposal() {
    if (S.gameState !== 'PROPOSAL') return;
    S.proposalTimer = Math.max(S.proposalTimer, proposalEnd() - 1);
}

export function updateProposal() {
    const { player, bride } = S;
    const F = LEVELS[S.currentPhase].finale;
    S.proposalTimer++;
    const t = S.proposalTimer;
    const midX = (player.x + bride.x) / 2 + 19;
    const worried = !!F.worried;

    // Câmera centraliza o casal
    const targetCam = midX - width / 2;
    S.cameraX += (targetCam - S.cameraX) * 0.06;
    S.cameraX = Math.max(0, Math.min(S.cameraX, LEVEL_LENGTH + 520 - width));

    if (t === 1) playSound('proposal');

    if (t < PROPOSAL_KNEEL) {
        player.pose = 'idle';
        player.expr = 'normal';
        bride.expr = 'surprised';
    } else if (t < proposalYes()) {
        if (F.kneel) {
            player.pose = 'kneel';
            player.ringBox = true;
            player.expr = 'blush';
        } else {
            const rp = F.ringPose;
            player.pose = (rp && t >= rp) ? 'ring' : 'idle';
            player.expr = 'blush';
        }
        bride.expr = (F.calm || t < 330) ? 'blush' : 'surprised';
    } else {
        if (!S.proposalCelebrated && worried) {
            S.proposalCelebrated = true;
            player.pose = 'idle';
            player.expr = 'hurt';
            bride.pose = 'idle';
            bride.expr = 'surprised';
            playSound('hit');
            S.shakeTimer = 14;
        }
        if (!S.proposalCelebrated) {
            S.proposalCelebrated = true;
            player.pose = 'happy';
            player.ringBox = false;
            player.expr = 'joy';
            bride.pose = 'happy';
            bride.expr = 'joy';
            bride.noBouquet = true;
            playSound('win');
            spawnParticles(midX, bride.y, 'red', 24, 'heart', { speed: 10, g: -0.03 });
        }
        if (!worried) {
            // Os dois se aproximam e pulam de alegria
            const targetX = bride.x - 34;
            player.x += (targetX - player.x) * 0.08;
            bride.hop = Math.abs(Math.sin(t * 0.16)) * 12;
            player.hop = Math.abs(Math.sin(t * 0.16 + 0.6)) * 12;
        }
    }

    // Efeitos
    if (t < proposalYes()) {
        if (t % 24 === 0 && !worried) {
            spawnParticles(midX + (Math.random() - 0.5) * 70, bride.y - 10, Math.random() < 0.5 ? 'pink' : 'red', 1, 'heart', { speed: 1.5, g: -0.02 });
        }
        if (F.kneel && t >= PROPOSAL_KNEEL && t % 12 === 0) {
            spawnParticles(player.x + player.w / 2 + 28, player.y + 34, '#fff3b8', 1, 'spark', { speed: 3, g: 0 });
        }
    } else if (worried) {
        if (t % 14 === 0) {
            spawnParticles(player.x + 10 + Math.random() * 20, player.y - 4, '#7fd0ff', 1, 'burst', { speed: 1.5, g: 0.12 });
            spawnParticles(bride.x + 10 + Math.random() * 20, bride.y - 4, '#7fd0ff', 1, 'burst', { speed: 1.5, g: 0.12 });
        }
    } else {
        if (t % 16 === 0) {
            spawnFirework(midX + (Math.random() - 0.5) * 560, GROUND_Y - 360 + Math.random() * 120);
        }
        if (t < proposalEnd() - 40) spawnConfetti(2, GROUND_Y - 330);
        if (t % 9 === 0) {
            spawnParticles(midX + (Math.random() - 0.5) * 100, bride.y - 30, Math.random() < 0.5 ? 'pink' : 'gold', 1, 'heart', { speed: 3, g: -0.04 });
        }
    }

    updateParticles();
    if (t >= proposalEnd()) {
        endGame(true);
    }
}

export function drawFinaleOverlay(ctx) {
    const { player, bride } = S;
    const F = LEVELS[S.currentPhase].finale;
    const t = S.proposalTimer;

    // Vinheta rosada: só as bordas escurecem, o centro (casal) fica limpo
    const k = easeOut(t / 90);
    const vx = Math.min(width - 200, Math.max(200, (player.x + bride.x) / 2 + 19 - S.cameraX));
    const worried = !!F.worried;
    const vg = ctx.createRadialGradient(vx, 380, 120, vx, 380, 620);
    vg.addColorStop(0, worried ? 'rgba(20, 20, 70, 0)' : 'rgba(120, 20, 80, 0)');
    vg.addColorStop(0.6, worried ? `rgba(25, 25, 80, ${0.22 * k})` : `rgba(150, 30, 100, ${0.18 * k})`);
    vg.addColorStop(1, worried ? `rgba(10, 10, 50, ${0.6 * k})` : `rgba(90, 10, 70, ${0.55 * k})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, width, height);

    // Clarão no "SIM!"
    if (!worried && t >= proposalYes() && t < proposalYes() + 24) {
        ctx.fillStyle = `rgba(255,255,255,${1 - (t - proposalYes()) / 24})`;
        ctx.fillRect(0, 0, width, height);
    }

    if (S.gameState === 'PROPOSAL') {
        if (t >= proposalYes() + 10) {
            const title = F.title(S.selectedCouple);
            const pulse = 1 + Math.sin(t * 0.15) * 0.06;
            ctx.save();
            ctx.translate(width / 2, F.titleY || 130);
            ctx.scale(pulse, pulse);
            drawOutlinedText(ctx, title, 0, 0, 30, '#ffffff', worried ? '#2a2f7a' : '#c9184a');
            ctx.restore();
        }
        if (t > 60) {
            ctx.save();
            ctx.font = '8px "Press Start 2P", monospace';
            ctx.textAlign = 'right';
            ctx.fillStyle = '#b9c1ff';
            ctx.fillText('TOQUE PARA PULAR', width - 16, height - 20);
            ctx.restore();
        }
    }
}
