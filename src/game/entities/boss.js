/**
 * MARRY ME - Cancelamento: o grande antagonista da jornada (chefão da fase 5).
 *
 * Surge quando o noivo chega na metade do percurso (campo boss nos dados da fase). A câmera trava numa
 * arena (a tela daquele momento), o céu fica avermelhado e ele só some quando a barra de vida zera.
 * Ataques: calendários riscados (mirados no jogador) e contratos destruídos (chovem do alto).
 */
import { img } from '../assets/images';
import { playSound } from '../core/audio';
import { GROUND_Y, LEVEL_LENGTH, OUTLINE, height, width } from '../core/config';
import { addScore } from '../core/hud';
import { S } from '../core/state';
import { checkAABB, drawGlow, rect, scaledCrop } from '../core/utils';
import { LEVELS } from '../levels';
import { drawBubble, drawOutlinedText } from '../ui/dialogs';
import { damagePlayer } from './combat';
import { spawnConfetti, spawnParticles } from './particles';

const BOSS_W = 72;

const BOSS_H = 118;

const BOSS_HOVER_TOP = GROUND_Y - 24 - BOSS_H;   // ele flutua 24 px acima do chão

const BOSS_HIT_MSG = 'O Cancelamento riscou o seu grande dia!';

// O poder do buquê (encostar nele) só tira até 30% da vida dele. Ao chegar nesse limite ele entra em
// fúria e o noivo é jogado para longe. O resto da vida só cai com os beijos.
const BOSS_RAM_LIMIT = 0.3;

// --- Imagens do vilão (personagens/vilao): 14 quadros + o calendário e o contrato dos ataques ---
// Qual quadro é usado em cada situação.
const BOSS_FRAMES = {
    idle:    ['vilao', 'vilao-2'],      // parado (alterna os dois, como respirando)
    laugh:   'vilao-3',                 // riso maldoso (quando o jogador leva dano)
    angry:   'vilao-4',                 // irritado (na segunda metade da vida)
    windup:  'vilao-5',                 // preparando o cancelamento (calendário erguido)
    attack:  ['vilao-7', 'vilao-6'],    // ataque: solta o calendário e depois ele sai voando
    super:   'vilao-9',                 // super ataque (tempestade)
    hurt:    'vilao-10',                // levou um beijo
    dying:   ['vilao-11', 'vilao-12', 'vilao-13', 'vilao-14'],   // derrota: desmorona, racha, explode e some
    victory: 'vilao-8'                  // chegada triunfal (braços para o alto)
};

const BOSS_FILES = ['vilao', 'vilao-2', 'vilao-3', 'vilao-4', 'vilao-5', 'vilao-6', 'vilao-7', 'vilao-8',
    'vilao-9', 'vilao-10', 'vilao-11', 'vilao-12', 'vilao-13', 'vilao-14'];

const BOSS_IMGS = {};

BOSS_FILES.forEach(n => { BOSS_IMGS[n] = img('personagens/vilao/' + n); });

// imagens de 512 px, todas com o corpo na mesma posição: o corpo fica em x=292 e o fundo da capa em y=474
const BOSS_CROP = { x: 8, y: 26, w: 496, h: 462 };

const BOSS_PIVOT_X = 292;

const BOSS_BASE_Y = 474;

const BOSS_SCALE = 0.3;                      // 436 px de altura da imagem viram uns 130 px no jogo

const BOSS_CACHE = {};

function bossImage(name) {
    const im = BOSS_IMGS[name];
    if (!im || !im.complete || im.naturalWidth === 0) return null;
    if (!BOSS_CACHE[name]) {
        BOSS_CACHE[name] = scaledCrop(im, BOSS_CROP, Math.round(BOSS_CROP.w * BOSS_SCALE), Math.round(BOSS_CROP.h * BOSS_SCALE), 512);
    }
    return BOSS_CACHE[name];
}

// --- Efeitos dos ataques em imagem (vilao-ataques) ---
//  calFly: calendário voando | calHit: calendário acertando | conFall: contrato caindo
//  conHit: contrato acertando | magic: magia na mão dele enquanto prepara o ataque
const BOSS_FX_FILES = {
    calFly:  ['calendario-voando-1', 'calendario-voando-2', 'calendario-voando-3'],
    calHit:  ['calendario-impacto-1', 'calendario-impacto-2', 'calendario-impacto-3'],
    conFall: ['contrato-caindo-1', 'contrato-caindo-2'],
    conHit:  ['contrato-impacto-1', 'contrato-impacto-2', 'contrato-impacto-3'],
    magic:   ['magia-conjuracao-1', 'magia-conjuracao-2', 'magia-conjuracao-3'],
    magicFly: ['magia-conjuracao-1', 'magia-conjuracao-2', 'magia-conjuracao-3']   // a mesma magia, lançada
};

// imagens de 256 px, desenhadas inteiras (o efeito já vem centralizado); escala = tamanho no jogo / 256
const BOSS_FX_SCALE = { calFly: 0.25, calHit: 0.28, conFall: 0.1725, conHit: 0.253, magic: 0.35, magicFly: 0.3 };

const BOSS_FX = {};

Object.keys(BOSS_FX_FILES).forEach(k => {
    BOSS_FX[k] = BOSS_FX_FILES[k].map(n => img('vilao-ataques/' + n));
});

function bossFx(kind, i) {
    const im = BOSS_FX[kind][i];
    if (!im || !im.complete || im.naturalWidth === 0) return null;
    const key = 'fx_' + kind + i;
    if (!BOSS_CACHE[key]) {
        const sz = Math.round(256 * BOSS_FX_SCALE[kind]);
        BOSS_CACHE[key] = scaledCrop(im, { x: 0, y: 0, w: 256, h: 256 }, sz, sz, 256);
    }
    return BOSS_CACHE[key];
}

// Deixa prontas as imagens do chefão e dos ataques (para o primeiro quadro da luta não travar)
export function warmBoss() {
    BOSS_FILES.forEach(n => bossImage(n));
    Object.keys(BOSS_FX_FILES).forEach(k => BOSS_FX_FILES[k].forEach((_, i) => bossFx(k, i)));
}

// Qual quadro desenhar agora
function bossFrameName(b, pose, expr, frame) {
    const F = BOSS_FRAMES;
    if (b.state === 'dying') return F.dying[Math.min(F.dying.length - 1, Math.floor(b.deadT / 30))];
    if (b.flash > 0) return F.hurt;
    if (b.state === 'enter') return F.victory;
    if (pose === 'windup') return F.windup;
    if (pose === 'attack') return F.attack[b.atkT < 12 ? 0 : 1];
    if (pose === 'super') return F.super;
    if (expr === 'laugh') return F.laugh;
    if (expr === 'angry') return F.angry;
    return F.idle[Math.floor(frame / 30) % 2];
}

function spawnBoss() {
    const cfg = LEVELS[S.currentPhase].boss;
    const x = S.bossArena.right - 230;
    S.boss = {
        x, y: -170, w: BOSS_W, h: BOSS_H,
        hp: cfg.hp, maxHp: cfg.hp, state: 'enter', t: 0,
        flash: 0, iframes: 0, cool: 100, attack: '', atkT: 0, count: 0, contactDmg: 0, furious: false,
        say: 'TUDO ESTAVA PERFEITO... ATÉ EU CHEGAR!', sayT: 240, deadT: 0
    };
    S.bossShots = [];
    S.shakeTimer = 30;
    playSound('hit');
    spawnParticles(x + BOSS_W / 2, BOSS_HOVER_TOP + 50, '#ff3b5c', 20, 'burst', { speed: 9 });
}

// Dano no chefão (beijo = 1; contato com o poder do buquê = 2). Retorna true se ele caiu.
function hurtBoss(n) {
    const b = S.boss;
    if (!b || b.state === 'enter' || b.state === 'dying' || b.iframes > 0) return false;
    b.hp = Math.max(0, b.hp - n);
    b.flash = 10;
    b.iframes = 8;
    playSound('stomp');
    spawnParticles(b.x + b.w / 2, b.y + b.h / 2, '#ff5577', 8, 'burst');
    spawnParticles(b.x + b.w / 2, b.y + b.h / 2, 'pink', 2, 'heart');
    if (b.hp <= 0) {
        b.state = 'dying';
        b.deadT = 0;
        b.say = 'NÃO... EU ESTAVA QUASE LÁ...';
        b.sayT = 120;
        S.shakeTimer = 40;
        S.bossShots.forEach(s => spawnParticles(s.x, s.y, '#ffffff', 4, 'spark', { speed: 4, g: 0 }));
        S.bossShots = [];
        return true;
    }
    return false;
}

// Está furioso? (metade da vida ou limite do poder do buquê atingido)
function bossRage(b) {
    return b.furious || b.hp <= b.maxHp * 0.5;
}

// O noivo com o poder do buquê encosta no chefão: tira vida até o limite; no limite, fúria e arremesso
function bossRam(b) {
    if (b.iframes > 0) return;
    const cap = Math.floor(b.maxHp * BOSS_RAM_LIMIT);
    const dmg = Math.min(2, cap - b.contactDmg);
    if (dmg > 0) {
        b.contactDmg += dmg;
        hurtBoss(dmg);
    }
    if (S.boss && b.contactDmg >= cap && !b.furious) enrageBoss(b);
}

function enrageBoss(b) {
    const player = S.player;
    b.furious = true;
    b.cool = Math.min(b.cool, 25);   // se ele estava preparando um ataque, ele o solta normalmente
    b.count = 0;                     // o primeiro ataque furioso é a tempestade
    b.say = 'CHEGA! AGORA VOCÊ VAI VER!';
    b.sayT = 150;
    S.shakeTimer = 24;
    playSound('hit');
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    spawnParticles(cx, cy, '#ff3b5c', 26, 'burst', { speed: 11 });
    spawnParticles(cx, cy, '#ffffff', 8, 'spark', { speed: 8, g: 0 });
    S.popups.push({ x: cx, y: b.y - 6, text: 'FÚRIA!', color: '#ff3b5c', life: 70, maxLife: 70 });
    // joga o noivo para longe e dissipa o poder do buquê
    const dir = (player.x + player.w / 2) < cx ? -1 : 1;
    player.knockVx = dir * 16;
    player.knockT = 30;
    player.vy = -10;
    player.grounded = false;
    player.power = 0;
    player.invulnTimer = Math.max(player.invulnTimer, 70);
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#ff8fb1', 10, 'petal', { speed: 8, g: 0.05 });
}

function startBossAttack(b, rage) {
    const pattern = rage ? ['storm', 'calendar', 'contracts', 'storm'] : ['calendar', 'contracts', 'calendar', 'contracts'];
    b.attack = pattern[b.count++ % pattern.length];
    b.state = 'windup';
    b.atkT = 0;
    playSound('charge');
}

function fireBossAttack(b, rage) {
    const player = S.player;
    const arena = S.bossArena;
    const W = arena.right - arena.left;
    const calendars = (spreads, type = 'calendar') => {
        const side = (player.x + player.w / 2) < (b.x + b.w / 2) ? -1 : 1;
        const ox = b.x + b.w / 2 + side * 46, oy = b.y + 32;
        const base = Math.atan2(player.y + player.h * 0.5 - oy, player.x + player.w / 2 - ox);
        const speed = rage ? 4.6 : 3.9;
        spreads.forEach((d, i) => {
            S.bossShots.push({
                type, x: ox, y: oy, vx: Math.cos(base + d) * speed, vy: Math.sin(base + d) * speed,
                rot: 0, vr: (i % 2 ? -1 : 1) * 0.08, t: 0, life: 320
            });
        });
        spawnParticles(ox, oy, '#ff3b5c', 8, 'burst');
    };
    const contracts = (n) => {
        for (let i = 0; i < n; i++) {
            S.bossShots.push({
                type: 'contract', x: arena.left + 30 + Math.random() * (W - 60), y: -20 - i * 34,
                vx: 0, vy: 2 + Math.random() * 0.8, rot: 0, t: Math.floor(Math.random() * 60), ph: Math.random() * 6, life: 520
            });
        }
    };
    if (b.attack === 'calendar') {
        // no começo ele lança a magia de conjuração; furioso, solta três calendários
        if (rage) calendars([-0.28, 0, 0.28]);
        else calendars([0], 'magic');
    }
    else if (b.attack === 'contracts') contracts(rage ? 7 : 5);
    else { calendars([-0.28, 0, 0.28]); contracts(6); }
    playSound('fire');
}

function updateBossShots() {
    const player = S.player;
    const shots = S.bossShots;
    for (let i = shots.length - 1; i >= 0; i--) {
        const s = shots[i];
        s.t++;
        s.life--;
        let box;
        if (s.type !== 'contract') {
            s.x += s.vx; s.y += s.vy; s.rot += s.vr;
            box = { x: s.x - 13, y: s.y - 13, w: 26, h: 26 };
        } else {
            s.y += s.vy;
            s.x += Math.sin(s.t * 0.08 + s.ph) * 0.8;
            s.rot = Math.sin(s.t * 0.08 + s.ph) * 0.4;
            box = { x: s.x - 10.5, y: s.y - 14, w: 21, h: 28 };
        }
        // rastro de brasas (calendário) e fiapos de fumaça (contrato)
        if (s.type !== 'contract' && s.t % 2 === 0) spawnParticles(s.x - s.vx * 1.5, s.y, s.t % 4 === 0 ? '#ff5577' : '#7a4fb0', 1, 'dot', { speed: 1, g: 0 });
        if (s.type === 'contract' && s.t % 8 === 0) spawnParticles(s.x, s.y - 8, '#7a4fb0', 1, 'dot', { speed: 1, g: -0.03 });
        let dead = s.life <= 0 || s.y > height + 30;
        // o calendário acabou de sair da mão dele: nos primeiros quadros ele passa pelas plataformas ao lado
        const fresh = s.type !== 'contract' && s.t < 18;
        if (!dead && !fresh) dead = S.platforms.some(p => checkAABB(box, p));
        if (!dead && checkAABB(box, player)) {
            dead = true;
            if (player.power > 0) spawnParticles(s.x, s.y, '#ffffff', 6, 'spark', { speed: 5, g: 0 });
            else damagePlayer(BOSS_HIT_MSG);
        }
        // o beijo do jogador destrói o ataque
        if (!dead) {
            for (const k of S.projectiles) {
                if (k.life > 0 && Math.hypot(k.x - s.x, k.y - s.y) < 20) {
                    k.life = 0;
                    dead = true;
                    addScore(50, s.x, s.y - 10);
                    spawnParticles(s.x, s.y, 'pink', 3, 'heart');
                    break;
                }
            }
        }
        if (dead) {
            if (s.type === 'magic') {
                // a magia não tem quadro de impacto próprio: estoura em brilho e faíscas
                spawnParticles(s.x, s.y, '#ff5577', 8, 'burst', { speed: 6 });
                spawnParticles(s.x, s.y, '#ffffff', 4, 'spark', { speed: 5, g: 0 });
            } else {
                S.bossBursts.push({ kind: s.type === 'calendar' ? 'calHit' : 'conHit', x: s.x, y: s.y, born: S.frameCount });
                spawnParticles(s.x, s.y, s.type === 'calendar' ? '#ff5577' : '#f1e6ee', 6, 'burst', { speed: 5 });
            }
            shots.splice(i, 1);
        }
    }
}

// Chamada a cada quadro da partida (scenes/play.js): gatilho, arena, céu vermelho, ataques e dano.
export function updateBossFight() {
    const L = LEVELS[S.currentPhase];
    const player = S.player;
    if (!L.boss) return;

    // gatilho: o noivo chegou em 50% do percurso (a mesma conta da barra de distância)
    if (!S.bossSpawned && player.x >= L.boss.at * (LEVEL_LENGTH - 300)) {
        S.bossSpawned = true;
        S.bossArena = { left: Math.round(S.cameraX), right: Math.round(S.cameraX) + width };
        spawnBoss();
    }

    // o céu vai ficando vermelho enquanto ele existe e volta ao normal depois
    S.bossTint += ((S.boss ? 1 : 0) - S.bossTint) * 0.04;
    if (S.bossTint < 0.01) S.bossTint = 0;

    // paredes invisíveis da arena
    if (S.bossArena) player.x = Math.min(Math.max(player.x, S.bossArena.left + 2), S.bossArena.right - player.w - 2);
    if (!S.boss) return;

    const b = S.boss;
    const frozen = player.freeze > 0;   // a câmera da fase 3 também congela o chefão
    if (!frozen) b.t++;
    if (b.flash > 0) b.flash--;
    if (b.iframes > 0) b.iframes--;
    if (b.sayT > 0) b.sayT--;

    if (b.state === 'dying') {
        b.deadT++;
        b.x += (Math.random() - 0.5) * 3;
        if (b.deadT % 4 === 0) spawnParticles(b.x + Math.random() * b.w, b.y + Math.random() * b.h, '#ff3b5c', 4, 'burst', { speed: 6 });
        if (b.deadT % 7 === 0) spawnParticles(b.x + Math.random() * b.w, b.y + Math.random() * b.h, '#ffffff', 2, 'spark', { speed: 5, g: 0 });
        if (b.deadT >= 120) {
            const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
            spawnParticles(cx, cy, '#ff3b5c', 40, 'burst', { speed: 12 });
            spawnParticles(cx, cy, '#ffd166', 20, 'spark', { speed: 10, g: 0 });
            spawnConfetti(30, GROUND_Y - 330);
            addScore(5000, cx, cy - 20, 'CANCELAMENTO DERROTADO!', '#ffd166');
            S.items.push({ type: 'heart', x: Math.round(cx), y: GROUND_Y - 50, collected: false });   // prêmio: uma vida
            S.shakeTimer = 30;
            playSound('win');
            S.boss = null;
            S.bossArena = null;
            S.bossShots = [];
        }
        return;
    }
    if (frozen) return;

    const rage = bossRage(b);
    const arena = S.bossArena;
    const W = arena.right - arena.left;

    if (b.state === 'enter') {
        const k = Math.min(1, b.t / 80);
        b.y = -170 + (BOSS_HOVER_TOP + 170) * (1 - Math.pow(1 - k, 3));
        if (b.t >= 80) { b.state = 'idle'; b.y = BOSS_HOVER_TOP; }
        return;
    }

    // flutua de um lado para o outro (e parado enquanto ataca)
    b.y = BOSS_HOVER_TOP + Math.sin(b.t * 0.06) * 5;
    if (b.state === 'idle') {
        const targetX = arena.left + W * 0.62 + Math.sin(b.t * 0.011) * W * 0.22 - b.w / 2;
        b.x += (targetX - b.x) * 0.03;
        b.cool--;
        if (b.cool <= 0) startBossAttack(b, rage);
    } else if (b.state === 'windup') {
        b.atkT++;
        if (b.atkT >= (rage ? 30 : 40)) {
            fireBossAttack(b, rage);
            b.state = 'attack';
            b.atkT = 0;
        }
    } else if (b.state === 'attack') {
        b.atkT++;
        if (b.atkT >= 24) {
            b.state = 'idle';
            b.cool = rage ? 70 : 105;
        }
    }

    updateBossShots();

    // beijos machucam o chefão
    const hit = { x: b.x + 6, y: b.y + 4, w: b.w - 12, h: b.h - 4 };
    for (const k of S.projectiles) {
        if (k.life > 0 && k.x > hit.x && k.x < hit.x + hit.w && k.y > hit.y && k.y < hit.y + hit.h) {
            k.life = 0;
            hurtBoss(1);
        }
    }

    // encostar nele machuca (com o poder do buquê, é ele que se machuca)
    const body = { x: b.x + 14, y: b.y + 14, w: b.w - 28, h: b.h - 18 };
    if (S.boss && S.boss.state !== 'dying' && checkAABB(player, body)) {
        if (player.power > 0) bossRam(b);
        else damagePlayer(BOSS_HIT_MSG);
    }
}

// ---------- Desenho ----------

export function drawBossShots(c, frame) {
    S.bossShots.forEach(s => {
        if (s.type === 'magic') {
            // magia de conjuração lançada: os 3 quadros da conjuração, com brilho
            drawGlow(c, s.x, s.y, 40, '#ff3b5c', 0.5);
            const fx = bossFx('magicFly', Math.floor(frame / 5) % 3);
            if (fx) c.drawImage(fx, Math.round(s.x - fx.width / 2), Math.round(s.y - fx.height / 2));
        } else if (s.type === 'calendar') {
            drawGlow(c, s.x, s.y, 34, '#ff3b5c', 0.4);
            const fx = bossFx('calFly', Math.floor(frame / 5) % 3);
            if (fx) {
                // as imagens voam para a esquerda (rastro à direita): gira e espelha conforme a direção
                const ang = Math.atan2(s.vy, s.vx);
                c.save();
                c.translate(Math.round(s.x), Math.round(s.y));
                if (s.vx < 0) { c.rotate(ang - Math.PI); } else { c.rotate(ang); c.scale(-1, 1); }
                c.drawImage(fx, -fx.width / 2, -fx.height / 2);
                c.restore();
            }
        } else {
            const fx = bossFx('conFall', Math.floor(frame / 10 + s.ph) % 2);
            if (fx) {
                c.save();
                c.translate(Math.round(s.x), Math.round(s.y));
                c.rotate(s.rot * 0.4);
                c.drawImage(fx, -fx.width / 2, -fx.height / 2);
                c.restore();
            }
        }
    });

    // impactos: 3 quadros curtos no ponto em que o ataque acertou
    const bursts = S.bossBursts;
    for (let i = bursts.length - 1; i >= 0; i--) {
        const bb = bursts[i];
        const k = Math.floor((frame - bb.born) / 5);
        if (k > 2) { bursts.splice(i, 1); continue; }
        const fx = bossFx(bb.kind, k);
        if (fx) c.drawImage(fx, Math.round(bb.x - fx.width / 2), Math.round(bb.y - fx.height / 2));
    }
}

// Magia na mão dele enquanto prepara o ataque (e um clarão logo depois de soltar)
export function drawBossCast(c, b) {
    const player = S.player;
    if (b.state !== 'windup' && !(b.state === 'attack' && b.atkT < 10)) return;
    const cx = b.x + b.w / 2;
    const side = (player.x + player.w / 2) < cx ? -1 : 1;
    const storm = b.attack === 'storm';
    const total = bossRage(b) ? 30 : 40;
    const k = b.state === 'windup' ? Math.min(2, Math.floor(b.atkT / (total / 3))) : 2;
    const flash = b.state === 'attack' ? 1 - b.atkT / 10 : 1;
    const spots = storm ? [[cx + 46, b.y + 32], [cx - 46, b.y + 32], [cx, b.y - 8]] : [[cx + side * 46, b.y + 32]];
    spots.forEach((p, i) => {
        const fx = bossFx('magic', (k + i) % 3);
        if (!fx) return;
        drawGlow(c, p[0], p[1], 44, '#ff3b5c', 0.5 * flash);
        c.save();
        c.globalAlpha = 0.5 + 0.5 * flash;
        c.drawImage(fx, Math.round(p[0] - fx.width / 2), Math.round(p[1] - fx.height / 2));
        c.restore();
    });
}

export function drawBoss(c, b, frame) {
    const player = S.player;
    const cx = Math.round(b.x + b.w / 2), bottom = Math.round(b.y + b.h);
    const face = (player.x + player.w / 2) < cx ? 1 : -1;   // o desenho olha para a esquerda; espelha quando o jogador está à direita
    const rage = bossRage(b);
    const dying = b.state === 'dying';
    let pose = 'idle';
    if (b.state === 'windup') pose = b.attack === 'storm' ? 'super' : 'windup';
    else if (b.state === 'attack') pose = b.attack === 'storm' ? 'super' : 'attack';
    else if (dying) pose = 'hurt';
    let expr = rage ? 'angry' : 'normal';
    if (pose === 'windup' || pose === 'attack') expr = 'laugh';
    if (pose === 'super' || dying) expr = 'angry';
    if (!dying && player.invulnTimer > 40) expr = 'laugh';   // ri quando o jogador leva dano

    const im = bossImage(bossFrameName(b, pose, expr, frame));
    if (!im) return;
    c.save();
    c.translate(dying ? cx + Math.round((Math.random() - 0.5) * 4) : cx, bottom);
    c.scale(face, 1);
    drawGlow(c, 0, -60, 125 + Math.sin(frame * 0.1) * 8, '#ff2a5a', 0.4);
    if (player.freeze > 0) drawGlow(c, 0, -60, 90, '#9ad8ff', 0.5);
    c.globalAlpha = (b.flash > 0 && frame % 4 < 2) ? 0.55 : 1;
    c.drawImage(im, Math.round(-(BOSS_PIVOT_X - BOSS_CROP.x) * BOSS_SCALE), Math.round(-(BOSS_BASE_Y - BOSS_CROP.y) * BOSS_SCALE) + 6);
    c.restore();
    if (!dying && frame % 6 === 0) {
        spawnParticles(cx + (Math.random() - 0.5) * 50, bottom - 20 - Math.random() * 60, '#ff3b5c', 1, 'dot', { speed: 1.5, g: -0.04 });
    }
}

// Barra de vida em cima da cabeça, com o nome
export function drawBossBar(c, b) {
    const cx = Math.round(b.x + b.w / 2);
    const w = 150, h = 12;
    const x = cx - w / 2, y = Math.round(b.y) - 30;
    const k = Math.max(0, b.hp / b.maxHp);
    rect(c, x - 3, y - 3, w + 6, h + 6, OUTLINE);
    rect(c, x, y, w, h, '#2a0c18');
    const fill = Math.round(w * k);
    rect(c, x, y, fill, h, k > 0.5 ? '#ff3b5c' : (k > 0.25 ? '#ff7a3b' : '#ffb03b'));
    rect(c, x, y, fill, 3, 'rgba(255, 255, 255, 0.35)');
    for (let i = 1; i < 8; i++) rect(c, x + Math.round(w * i / 8), y, 1, h, '#2a0c18');
    drawOutlinedText(c, 'CANCELAMENTO', cx, y - 10, 9, '#ffd0d8', '#3a0a18');
}

export function drawBossSay(c, b) {
    if (b.sayT > 0) drawBubble(c, b.say, Math.round(b.x + b.w / 2), Math.round(b.y) - 44);
}
