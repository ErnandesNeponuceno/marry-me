/**
 * MARRY ME - Um passo da partida: jogador, parceiro(a), itens, vilões, beijos e câmera.
 */
import { playSound } from '../core/audio';
import { BOTTLE_GRAVITY, CASTLE_X, FREEZE_DURATION, GRAVITY, GROUND_Y, LEVEL_LENGTH, MAX_LIVES, POWER_DURATION, height, width } from '../core/config';
import { addScore, endGame, updateHUD } from '../core/hud';
import { S, keys } from '../core/state';
import { checkAABB } from '../core/utils';
import { updateBossFight } from '../entities/boss';
import { damagePlayer, hurtEnemy, shootLoveHeart, updateCardShooter, updateDrunkThrower } from '../entities/combat';
import { ENEMY_DEFS } from '../entities/enemies';
import { breakBottle, spawnConfetti, spawnFirework, spawnImpact, spawnParticles, updateParticles } from '../entities/particles';
import { LEVELS } from '../levels';
import { updateAmbient } from '../world/scenery';
import { startProposal, updateProposal } from './finale';

const BRIDE_PHRASES = [
    'VOCÊ PRECISA ME ALCANÇAR!',
    'E A FESTA DE CASAMENTO?!',
    'QUERO VER UMA ALIANÇA!',
    'CORRE, AMOR, CORRE!',
    'O ALTAR ESTÁ LOGO ALI!'
];

// Plataformas que andam (campo move nos dados da fase): vão e voltam em seno.
// Quem está em cima delas é levado junto, e as alianças delas também.
function updateMovingPlatforms() {
    const player = S.player;
    S.platforms.forEach(p => {
        if (!p.move) return;
        const m = p.move;
        const off = Math.sin(S.frameCount * m.speed + m.phase) * m.range;
        const nx = m.axis === 'x' ? Math.round(p.baseX + off) : p.x;
        const ny = m.axis === 'y' ? Math.round(p.baseY + off) : p.y;
        const dx = nx - p.x;
        const riding = player.grounded && Math.abs(player.y + player.h - p.y) < 2 &&
            player.x + player.w > p.x && player.x < p.x + p.w;
        p.x = nx;
        p.y = ny;
        if (riding) {
            player.x += dx;
            player.y = p.y - player.h;
        }
    });
    S.rings.forEach(r => {
        if (r.follow) { r.x = r.follow.x + r.ox; r.y = r.follow.y + r.oy; }
    });
}

function updatePlayer() {
    const player = S.player;
    const spd = player.speed * (player.power > 0 ? 1.25 : 1);
    if (keys.left) {
        player.vx = -spd;
        player.facing = -1;
        player.runCycle += 0.28;
    } else if (keys.right) {
        player.vx = spd;
        player.facing = 1;
        player.runCycle += 0.28;
    } else {
        player.vx *= 0.8;
        if (Math.abs(player.vx) < 0.2) player.vx = 0;
    }

    // arremessado pelo chefão em fúria: a velocidade vem do empurrão, não das teclas
    if (player.knockT > 0) {
        player.vx = player.knockVx;
        player.knockVx *= 0.95;
        player.knockT--;
    }

    if (keys.up && player.grounded) {
        player.vy = player.jumpPower;
        player.grounded = false;
        playSound('jump');
        spawnParticles(player.x + player.w / 2, player.y + player.h, '#ffffff', 6);
    }
    if (keys.shoot) shootLoveHeart();

    if (player.invulnTimer > 0) player.invulnTimer--;
    if (player.shootCooldown > 0) player.shootCooldown--;
    if (player.castTimer > 0) player.castTimer--;
    if (player.emoteTimer > 0) player.emoteTimer--;
    if (player.freeze > 0) player.freeze--;   // câmera da fase 3: vilões parados
    if (S.flashTimer > 0) S.flashTimer--;
    if (player.power > 0) {
        player.power--;
        if (S.frameCount % 4 === 0) {
            spawnParticles(player.x + player.w / 2, player.y + player.h / 2, Math.random() < 0.5 ? '#ff8fb1' : '#ffffff', 1, 'petal', { speed: 2, g: 0.05 });
        }
    }

    player.x += player.vx;
    if (player.x < 0) player.x = 0;
    S.platforms.forEach(plat => {
        if (checkAABB(player, plat)) {
            if (player.vx > 0) player.x = plat.x - player.w;
            else if (player.vx < 0) player.x = plat.x + plat.w;
        }
    });

    player.vy += GRAVITY;
    player.y += player.vy;
    player.grounded = false;
    S.platforms.forEach(plat => {
        if (checkAABB(player, plat)) {
            if (player.vy > 0) {
                player.y = plat.y - player.h;
                player.vy = 0;
                player.grounded = true;
            } else if (player.vy < 0) {
                player.y = plat.y + plat.h;
                player.vy = 0;
            }
        }
    });

    // Queda em abismo
    if (player.y > height + 60) {
        player.lives--;
        S.shakeTimer = 12;
        updateHUD();
        if (player.lives <= 0) {
            endGame(false, 'Você caiu em um abismo no caminho para o altar!');
            return false;
        }
        player.x = Math.max(100, S.cameraX + 80);
        player.y = 120;
        player.vy = 0;
        player.invulnTimer = 80;
        playSound('hit');
    }
    return true;
}

function updateBride() {
    const { player, bride } = S;
    const L = LEVELS[S.currentPhase];
    const distToBride = bride.x - player.x;
    if (L.brideMode === 'wait') {
        bride.speechTimer = 1; // parado com o balão sempre à mostra
    } else if (bride.speechTimer > 0) {
        bride.speechTimer--;
    } else {
        bride.speechText = BRIDE_PHRASES[Math.floor(Math.random() * BRIDE_PHRASES.length)];
        bride.speechTimer = 220;
        bride.charmed = false;
    }

    if (bride.x < CASTLE_X - 10) { // para na frente da porta; o jogador fica à esquerda dela
        let targetBrideSpeed = 4.6;
        if (distToBride > 520) targetBrideSpeed = 2.8;
        if (distToBride < 160) targetBrideSpeed = 5.1;
        bride.vx += (targetBrideSpeed - bride.vx) * 0.05;
        bride.x += bride.vx;
        bride.runCycle += 0.5; // pernas rápidas o bastante para não parecer que desliza

        // Degraus do terreno: não atravessa a parede, empurrando-se para fora dela
        S.platforms.forEach(p => {
            if (p.type === 'ground' && checkAABB(bride, p) && bride.y + bride.h > p.y + 6) {
                bride.x = p.x - bride.w;
            }
        });

        // Olha à frente: pula buracos e degraus
        const lookAheadX = bride.x + bride.w + 35;
        const lookStepX = bride.x + bride.w + 60;
        let groundAhead = false;
        let stepAhead = false;
        S.platforms.forEach(p => {
            if (p.type !== 'ground') return;
            if (lookAheadX >= p.x && lookAheadX <= p.x + p.w) groundAhead = true;
            if (lookStepX >= p.x && lookStepX <= p.x + p.w && p.y < bride.y + bride.h - 8) stepAhead = true;
        });
        if ((!groundAhead || stepAhead) && bride.grounded) {
            bride.vy = -13.5;
            bride.grounded = false;
        }
    } else {
        bride.vx = 0;
        bride.speechText = L.waitText;
    }

    bride.vy += GRAVITY;
    bride.y += bride.vy;
    bride.grounded = false;
    S.platforms.forEach(plat => {
        if (checkAABB(bride, plat) && bride.vy > 0) {
            bride.y = plat.y - bride.h;
            bride.vy = 0;
            bride.grounded = true;
        }
    });
    if (bride.y > GROUND_Y - bride.h) {
        bride.y = GROUND_Y - bride.h;
        bride.vy = 0;
        bride.grounded = true;
    }
}

function collectStuff() {
    const player = S.player;
    // Alianças (somam pontos)
    S.rings.forEach(ring => {
        if (ring.collected) return;
        const dx = (player.x + player.w / 2) - ring.x;
        const dy = (player.y + player.h / 2) - ring.y;
        if (Math.hypot(dx, dy) < ring.r + 24) {
            ring.collected = true;
            player.rings++;
            addScore(100, ring.x, ring.y - 10);
            playSound('ring');
            spawnParticles(ring.x, ring.y, '#ffd166', 6, 'spark', { speed: 6, g: 0.05 });
        }
    });

    // Itens especiais
    S.items.forEach(item => {
        if (item.collected) return;
        const dx = (player.x + player.w / 2) - item.x;
        const dy = (player.y + player.h / 2) - item.y;
        if (Math.hypot(dx, dy) > 38) return;
        item.collected = true;
        player.emoteTimer = 50;
        if (item.type === 'bouquet') {
            player.power = POWER_DURATION;
            addScore(300, item.x, item.y - 20, 'PODER DO BUQUÊ!', '#ff8fb1');
            playSound('bouquet');
            spawnParticles(item.x, item.y, '#ff8fb1', 14, 'petal', { speed: 9, g: 0.05 });
        } else if (item.type === 'camera') {
            player.freeze = FREEZE_DURATION;
            S.flashTimer = 14;
            addScore(300, item.x, item.y - 20, 'CLIQUE! TODOS PARADOS!', '#9ad8ff');
            playSound('shutter');
            spawnParticles(item.x, item.y, '#ffffff', 12, 'spark', { speed: 9, g: 0 });
        } else {
            if (player.lives < MAX_LIVES) {
                player.lives++;
                S.popups.push({ x: item.x, y: item.y - 20, text: '+1 VIDA', color: '#ff6f91', life: 55, maxLife: 55 });
            } else {
                addScore(500, item.x, item.y - 20);
            }
            playSound('life');
            spawnParticles(item.x, item.y, 'red', 8, 'heart', { speed: 8, g: -0.02 });
        }
    });
}

function updateEnemies() {
    const player = S.player;
    // A câmera fotográfica (fase 3) deixa todos parados enquanto o efeito durar
    const frozen = player.freeze > 0;
    S.enemies.forEach(enemy => {
        if (enemy.deadT > 0) enemy.deadT--;
        if (!enemy.alive) return;
        if (enemy.flash > 0) enemy.flash--;
        if (enemy.iframes > 0) enemy.iframes--;

        enemy.frozen = frozen;
        if (!frozen) {
            // O cartão e o convidado param para mirar; os outros vilões só patrulham
            if (!(enemy.charge > 0)) {
                enemy.x += enemy.vx;
                if (enemy.x <= enemy.minX || enemy.x + enemy.w >= enemy.maxX) enemy.vx *= -1;
            }
            if (enemy.type === 'cartao') updateCardShooter(enemy);
            if (enemy.type === 'convidado') updateDrunkThrower(enemy);

            // Parentes dão pulinhos enquanto reclamam
            if (enemy.type === 'parente') {
                enemy.vy += GRAVITY * 0.7;
                enemy.y += enemy.vy;
                if (enemy.y >= enemy.groundY - enemy.h) {
                    enemy.y = enemy.groundY - enemy.h;
                    enemy.vy = 0;
                    if (Math.random() < 0.012) enemy.vy = -8;
                }
            }
        }
        // Balão de fala quando o jogador chega perto
        const nowNear = Math.abs(enemy.x - player.x) < 300;
        if (nowNear && !enemy.near) {
            const lines = ENEMY_DEFS[enemy.type].lines;
            enemy.line = lines[Math.floor(Math.random() * lines.length)];
        }
        enemy.near = nowNear;

        if (enemy.iframes > 0 || !checkAABB(player, enemy)) return;
        if (frozen) {
            // parado: não machuca, mas ainda dá para pisar nele
            if (player.vy > 0 && (player.y + player.h - player.vy) <= enemy.y + 16) {
                hurtEnemy(enemy);
                player.vy = -10.5;
            }
            return;
        }

        if (player.power > 0) {
            enemy.hp = 1;
            hurtEnemy(enemy);
            return;
        }
        const isStomping = player.vy > 0 && (player.y + player.h - player.vy) <= enemy.y + 16;
        if (isStomping) {
            hurtEnemy(enemy);
            player.vy = -10.5;
        } else {
            damagePlayer('Um obstáculo atrapalhou seu caminho até o altar!');
        }
    });
}

// Bolas de fogo dos cartões
function updateEnemyShots() {
    const { player } = S;
    const frozen = player.freeze > 0;
    for (let i = S.enemyShots.length - 1; i >= 0; i--) {
        const s = S.enemyShots[i];
        if (frozen) continue;
        s.x += s.vx;
        s.life--;
        if (S.frameCount % 2 === 0) {
            spawnParticles(s.x - Math.sign(s.vx) * 9, s.y, '#ff9a1f', 1, 'burst', { speed: 1.5, g: -0.03 });
        }
        const box = { x: s.x - 8, y: s.y - 8, w: 16, h: 16 };
        let dead = s.life <= 0;
        // bate no chão, num degrau ou numa plataforma
        if (!dead) dead = S.platforms.some(p => checkAABB(box, p));
        // acerta o jogador (o poder do buquê protege)
        if (!dead && checkAABB(box, player)) {
            dead = true;
            if (player.power > 0) spawnParticles(s.x, s.y, '#ffffff', 6, 'spark', { speed: 5, g: 0 });
            else damagePlayer('Uma bola de fogo de cartão de crédito queimou seu caminho!');
        }
        // o beijo do jogador apaga a bola de fogo
        if (!dead) {
            for (const k of S.projectiles) {
                if (k.life > 0 && Math.hypot(k.x - s.x, k.y - s.y) < 18) {
                    k.life = 0;
                    dead = true;
                    addScore(50, s.x, s.y - 10);
                    spawnParticles(s.x, s.y, 'pink', 3, 'heart');
                    break;
                }
            }
        }
        if (dead) {
            spawnImpact(s.x, s.y);
            S.enemyShots.splice(i, 1);
        }
    }
}

// Garrafas do convidado inconveniente
function updateBottles() {
    const { player } = S;
    const frozen = player.freeze > 0;
    for (let i = S.enemyBottles.length - 1; i >= 0; i--) {
        const b = S.enemyBottles[i];
        if (frozen) continue;
        b.x += b.vx;
        b.y += b.vy;
        b.vy += BOTTLE_GRAVITY;
        b.rot += 0.3 * (b.vx < 0 ? -1 : 1);
        b.life--;
        const box = { x: b.x - 7, y: b.y - 7, w: 14, h: 14 };
        let dead = b.life <= 0 || b.y > height + 40;
        // quebra no chão, num degrau ou numa plataforma
        if (!dead) dead = S.platforms.some(p => checkAABB(box, p));
        // acerta o jogador (o poder do buquê protege)
        if (!dead && checkAABB(box, player)) {
            dead = true;
            if (player.power > 0) spawnParticles(b.x, b.y, '#ffffff', 6, 'spark', { speed: 5, g: 0 });
            else damagePlayer('Uma garrafa de um convidado inconveniente acertou você!');
        }
        // o beijo do jogador também quebra a garrafa
        if (!dead) {
            for (const k of S.projectiles) {
                if (k.life > 0 && Math.hypot(k.x - b.x, k.y - b.y) < 16) {
                    k.life = 0;
                    dead = true;
                    addScore(50, b.x, b.y - 10);
                    spawnParticles(b.x, b.y, 'pink', 3, 'heart');
                    break;
                }
            }
        }
        if (dead) {
            breakBottle(b.x, b.y);
            S.enemyBottles.splice(i, 1);
        }
    }
}

function updateKisses() {
    const { player, bride } = S;
    const projectiles = S.projectiles;
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        p.life--;
        if (S.frameCount % 3 === 0) spawnParticles(p.x, p.y, '#ffb3d1', 1, 'dot', { speed: 1, g: 0 });

        S.enemies.forEach(enemy => {
            if (enemy.alive && p.life > 0 &&
                p.x > enemy.x && p.x < enemy.x + enemy.w &&
                p.y > enemy.y && p.y < enemy.y + enemy.h) {
                if (enemy.iframes <= 0) {
                    p.life = 0;
                    hurtEnemy(enemy);
                    spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, 'pink', 4, 'heart');
                }
            }
        });

        if (!LEVELS[S.currentPhase].suit && p.x > bride.x && p.x < bride.x + bride.w && p.y > bride.y && p.y < bride.y + bride.h) {
            bride.vx = 1.2;
            bride.speechText = player.gender === 'female' ? 'OWNN! QUE FOFA!' : 'OWNN! QUE FOFO!';
            bride.speechTimer = 110;
            bride.charmed = true;
            p.life = 0;
            playSound('ring');
            spawnParticles(bride.x + 19, bride.y, 'red', 6, 'heart', { speed: 6, g: -0.02 });
        }
        if (p.life <= 0) projectiles.splice(i, 1);
    }
}

// Um passo do jogo (60 por segundo)
export function update() {
    S.frameCount++;
    if (S.shakeTimer > 0) S.shakeTimer--;
    updateAmbient(S.frameCount);

    if (S.gameState === 'PROPOSAL') {
        updateProposal();
        return;
    }
    if (S.gameState === 'WIN') {
        S.proposalTimer++;
        if (S.frameCount % 16 === 0) spawnFirework(S.cameraX + 200 + Math.random() * 560, 130 + Math.random() * 120);
        if (S.frameCount % 4 === 0) spawnConfetti(1, GROUND_Y - 330);
        S.bride.hop = Math.abs(Math.sin(S.proposalTimer * 0.16)) * 12;
        S.player.hop = Math.abs(Math.sin(S.proposalTimer * 0.16 + 0.6)) * 12;
        updateParticles();
        return;
    }
    if (S.gameState !== 'PLAYING') return;

    updateMovingPlatforms();
    if (!updatePlayer()) return;
    updateBossFight();   // chefão da fase 5: gatilho, arena, ataques
    if (S.gameState !== 'PLAYING') return;
    updateBride();

    // Alcançou o amor: começa o pedido
    if (S.bride.grounded && checkAABB(S.player, S.bride)) {
        startProposal();
        return;
    }

    collectStuff();
    updateEnemies();
    updateEnemyShots();
    updateBottles();
    if (S.gameState !== 'PLAYING') return;   // perdeu a última vida neste passo
    updateKisses();

    // Câmera
    if (S.bossArena) {
        S.cameraX += (S.bossArena.left - S.cameraX) * 0.25;   // luta com o chefão: a câmera fica na arena
    } else {
        const targetCamX = S.player.x - width * 0.3;
        S.cameraX += (targetCamX - S.cameraX) * 0.12;
        S.cameraX = Math.max(0, Math.min(S.cameraX, LEVEL_LENGTH - width + 200));
    }

    if (S.bride.vx > 0.5) S.bride.facing = 1;
    updateParticles();
    updateHUD();
}
