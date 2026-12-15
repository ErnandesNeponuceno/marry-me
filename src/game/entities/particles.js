/**
 * MARRY ME - Criação e atualização de partículas, fogos e confete.
 */
import { playSound } from '../core/audio';
import { width } from '../core/config';
import { S } from '../core/state';
import { impactImage } from './effects';

export function spawnParticles(x, y, color, count, kind = 'dot', opts = {}) {
    const sp = opts.speed || 7;
    for (let i = 0; i < count; i++) {
        S.particles.push({
            x, y,
            vx: (Math.random() - 0.5) * sp,
            vy: (Math.random() - 1) * sp,
            life: 35 + Math.random() * 20, maxLife: 55,
            color, kind,
            size: kind === 'heart' ? 0.5 + Math.random() * 0.5 : 2 + Math.random() * 3,
            g: opts.g !== undefined ? opts.g : 0.15,
            rot: Math.random() * 6
        });
    }
}

// Explosão da bola de fogo (imagem). Sem a imagem, o desenho cai nas partículas de faísca.
export function spawnImpact(x, y) {
    if (impactImage()) {
        S.particles.push({ x, y, vx: 0, vy: 0, life: 14, maxLife: 14, color: '', kind: 'impact', size: 1, g: 0, rot: 0 });
    } else {
        spawnParticles(x, y, '#ffb347', 8, 'burst');
    }
}

// Garrafa quebrando: cacos verdes e brilhos
export function breakBottle(x, y) {
    S.bottleBursts.push({ x, y, born: S.frameCount });
    spawnParticles(x, y, '#6fd08c', 10, 'burst', { speed: 7 });
    spawnParticles(x, y, '#ffffff', 4, 'spark', { speed: 5, g: 0 });
    playSound('glass');
}

export function spawnFirework(x, y) {
    const cols = ['#ff4d6d', '#ffd166', '#ffffff', '#ff9ec4', '#9ae0ff'];
    const col = cols[Math.floor(Math.random() * cols.length)];
    for (let i = 0; i < 44; i++) {
        const ang = (i / 44) * Math.PI * 2;
        const sp = 2 + Math.random() * 3.5;
        S.particles.push({
            x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
            life: 55 + Math.random() * 20, maxLife: 75,
            color: col, kind: 'firework', size: 3, g: 0.05, rot: 0
        });
    }
    playSound('firework');
}

export function spawnConfetti(count, topY) {
    const cols = ['#ff4d6d', '#ffd166', '#ffffff', '#ff9ec4', '#9ae0ff', '#b8f2a0'];
    for (let i = 0; i < count; i++) {
        S.particles.push({
            x: S.cameraX + 60 + Math.random() * (width - 120), y: topY + Math.random() * 20,
            vx: (Math.random() - 0.5) * 1.5, vy: 1.2 + Math.random() * 1.5,
            life: 240, maxLife: 240,
            color: cols[Math.floor(Math.random() * cols.length)],
            kind: Math.random() < 0.3 ? 'petal' : 'confetti', size: 3, g: 0, rot: Math.random() * 6
        });
    }
}

export function updateParticles() {
    const particles = S.particles;
    for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx + ((pt.kind === 'confetti' || pt.kind === 'petal') ? Math.sin(pt.life * 0.1 + pt.rot) * 0.8 : 0);
        pt.y += pt.vy;
        pt.vy += pt.g;
        pt.life--;
        if (pt.life <= 0) particles.splice(i, 1);
    }
    const popups = S.popups;
    for (let i = popups.length - 1; i >= 0; i--) {
        const pp = popups[i];
        pp.y -= 0.8;
        pp.life--;
        if (pp.life <= 0) popups.splice(i, 1);
    }
}
