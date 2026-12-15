/**
 * MARRY ME - Desenho de cada quadro do jogo.
 */
import { CASTLE_X, GROUND_Y, width } from '../core/config';
import { S } from '../core/state';
import { blit, drawGlow, drawStar, easeOut } from '../core/utils';
import { drawBoss, drawBossBar, drawBossCast, drawBossSay, drawBossShots } from '../entities/boss';
import { drawPartner, drawProposer, partnerImageHeight, proposerImageHeight } from '../entities/characters';
import { drawBottle, drawBottleBursts, drawFireball, drawKiss, drawParticle, drawPopup } from '../entities/effects';
import { drawEnemy } from '../entities/enemies';
import { drawItem, drawRing, drawSuitProp, heartSprite } from '../entities/items';
import { LEVELS } from '../levels';
import { drawBubble, drawOutlinedText, drawSpeechBubble } from '../ui/dialogs';
import { drawAltar, drawPriest, priestMode } from '../world/altar';
import { drawCastle } from '../world/castle';
import { drawAmbient, drawScene } from '../world/scenery';
import { drawPitWater, drawPlatform } from '../world/terrain';
import { drawFinaleOverlay, lineText, proposalScript, proposalYes } from './finale';

export function draw(ctx) {
    const { player, bride } = S;
    const cameraX = S.cameraX;
    const frame = S.frameCount;
    ctx.imageSmoothingEnabled = false;
    ctx.save();

    // Zoom na cena do pedido
    const finale = S.gameState === 'PROPOSAL' || S.gameState === 'WIN';
    if (finale) {
        const z = 1 + 0.45 * easeOut(S.proposalTimer / 90);
        const px = (player.x + bride.x) / 2 + 19 - cameraX;
        ctx.translate(px, 410);
        ctx.scale(z, z);
        ctx.translate(-px, -410);
    }
    if (S.shakeTimer > 0) {
        ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    }

    drawScene(ctx, cameraX, frame);

    // chefão por perto: o céu e o cenário de fundo ficam avermelhados
    if (S.bossTint > 0.01) {
        ctx.fillStyle = 'rgba(185, 20, 45, ' + (0.36 * S.bossTint) + ')';
        ctx.fillRect(0, 0, width, 540);
        ctx.fillStyle = 'rgba(30, 0, 20, ' + (0.18 * S.bossTint) + ')';
        ctx.fillRect(0, 0, width, 540);
    }

    ctx.save();
    ctx.translate(-Math.round(cameraX), 0);

    // A porta do castelo se abre quando ela diz "SIM!"
    const castleOpen = S.gameState === 'WIN' || (S.gameState === 'PROPOSAL' && S.proposalTimer >= proposalYes());
    if (LEVELS[S.currentPhase].altar) drawAltar(ctx, CASTLE_X, GROUND_Y, frame, castleOpen);
    else drawCastle(ctx, CASTLE_X, GROUND_Y, frame, castleOpen);

    drawPitWater(ctx, S.platforms, Math.round(cameraX), frame);

    S.platforms.forEach(plat => {
        if (plat.x + plat.w < cameraX - 50 || plat.x > cameraX + width + 50) return;
        drawPlatform(ctx, plat, cameraX, frame);
    });

    S.rings.forEach(ring => {
        if (ring.collected || ring.x < cameraX - 50 || ring.x > cameraX + width + 50) return;
        drawRing(ctx, ring, frame);
    });

    S.items.forEach(item => {
        if (item.collected || item.x < cameraX - 60 || item.x > cameraX + width + 60) return;
        drawItem(ctx, item, frame);
    });

    S.enemies.forEach(enemy => {
        if (!enemy.alive && enemy.deadT <= 0) return;
        if (enemy.x < cameraX - 80 || enemy.x > cameraX + width + 80) return;
        drawEnemy(ctx, enemy, frame, enemy.near && enemy.alive);
    });

    // chefão: ele mesmo, magia na mão, ataques (por cima dele), barra de vida e fala
    const boss = S.boss;
    if (boss) {
        drawBoss(ctx, boss, frame);
        drawBossCast(ctx, boss);
    }
    drawBossShots(ctx, frame);
    if (boss) {
        drawBossBar(ctx, boss);
        drawBossSay(ctx, boss);
    }

    // padre do altar (atrás do casal)
    const priest = S.priest;
    if (priest) drawPriest(ctx, priest.x + priest.w / 2, priest.y + priest.h, frame, priestMode());

    // Casal (na fase 4 o terno espera no lugar do parceiro)
    if (LEVELS[S.currentPhase].suit) drawSuitProp(ctx, bride.x + bride.w / 2, bride.y + bride.h, frame, player.gender);
    else drawPartner(ctx, bride, frame);
    drawProposer(ctx, player, frame);

    // Caixinha de aliança brilhando durante o pedido
    if (player.ringBox) {
        const bx = player.x + player.w / 2 + 28;
        const by = player.y + 34;
        drawGlow(ctx, bx, by, 36, '#fff3b8', 0.55 + Math.sin(frame * 0.2) * 0.25);
        if (Math.floor(frame / 6) % 2) drawStar(ctx, bx + 2, by - 8, 6, '#fff3b8');
    }

    // Coração gigante sobre o casal após o "SIM"
    if (finale && S.proposalTimer >= proposalYes()) {
        const hx = (player.x + bride.x) / 2 + 19;
        const hy = bride.y - 54 - Math.sin(S.proposalTimer * 0.08) * 6;
        const pulse = 1 + Math.sin(S.proposalTimer * 0.2) * 0.1;
        if (LEVELS[S.currentPhase].finale.worried) {
            // preocupados: um "!?" tremendo sobre o casal
            const shake = Math.sin(S.proposalTimer * 0.9) * 2;
            drawOutlinedText(ctx, '!?', hx + shake, hy + 10, 34, '#ffd166', '#7a1020');
        } else {
            drawGlow(ctx, hx, hy, 70, '#ff8fb1', 0.6);
            blit(ctx, heartSprite('red', 5), hx, hy + 24, false, pulse, pulse);
        }
    }

    // Fala do pedido em balão, acima de quem está falando
    if (S.gameState === 'PROPOSAL') {
        let line = null;
        proposalScript().forEach(s => { if (S.proposalTimer >= s.t) line = s; });
        if (line) {
            const typed = Math.floor((S.proposalTimer - line.t) * 0.7);
            const speaker = line.who === 'AMOR' ? bride : (line.who === 'PADRE' && priest ? priest : player);
            // topo da cabeça de quem fala; o balão fica acima dele, com folga
            let headTop = speaker.y;
            const imgH = speaker === bride ? partnerImageHeight(bride) : (speaker === player ? proposerImageHeight(player) : 0);
            if (imgH > 0) headTop = speaker.y + speaker.h + 1 - imgH;
            let bottom = headTop - 12;
            if (S.proposalTimer >= proposalYes()) bottom = speaker.y - 105; // acima do coração
            drawSpeechBubble(ctx, lineText(line), typed, speaker.x + speaker.w / 2, bottom, {
                name: line.who,
                color: speaker === bride ? '#e0527e' : (speaker === priest ? '#7a4fb0' : '#2f7fc4'),
                frame
            });
        }
    }

    S.projectiles.forEach(p => drawKiss(ctx, p, frame));
    S.enemyShots.forEach(s => drawFireball(ctx, s, frame));
    S.enemyBottles.forEach(b => drawBottle(ctx, b));
    drawBottleBursts(ctx, frame);
    S.particles.forEach(pt => drawParticle(ctx, pt));
    S.popups.forEach(pp => drawPopup(ctx, pp));

    // Balão de fala do parceiro(a) enquanto corre
    if (S.gameState === 'PLAYING' && bride.speechTimer > 0 && bride.speechText && !LEVELS[S.currentPhase].suit) {
        drawBubble(ctx, bride.speechText, bride.x + bride.w / 2, bride.y - 6);
    }

    ctx.restore();
    if (S.sceneTheme === 'night') {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = '#e6e9f8';
        ctx.fillRect(0, 0, width, 540);
        ctx.restore();
    }
    drawAmbient(ctx, frame);
    ctx.restore();

    // clarão da câmera fotográfica
    if (S.flashTimer > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, S.flashTimer / 14 * 0.8);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, 540);
        ctx.restore();
    }

    if (finale) drawFinaleOverlay(ctx);
}
