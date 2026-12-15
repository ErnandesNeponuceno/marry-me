/**
 * Verificação do jogo sem celular: roda o motor (src/game) no Node, com o Skia e o React Native
 * trocados por versões falsas, e testa a fase 1 inteira (alcance das plataformas, vilões, derrota e final).
 * Não mostra imagem nenhuma: serve para pegar erros de lógica e de código antes de abrir no Android.
 *
 * Uso: node scripts/check-engine.js
 */
const path = require('path');
const fs = require('fs');
const Module = require('module');
const babel = require('@babel/core');

const ROOT = path.join(__dirname, '..');
const GAME = path.join(ROOT, 'src', 'game');

// ---------- Skia e React Native falsos ----------
let drawCalls = 0;
const fakeCanvas = () => new Proxy({}, { get: () => () => { drawCalls++; } });
const fakeImage = (w, h) => ({ width: () => w, height: () => h });
const skia = {
    Skia: {
        Color: (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); const a = m ? Number((m[1].split(',')[3] ?? '1')) : 1; return [0, 0, 0, a]; },
        Paint: () => new Proxy({}, { get: () => () => {} }),
        Font: (tf, size) => ({ getTextWidth: (t) => t.length * size, getMetrics: () => ({ ascent: -size, descent: 0 }) }),
        Surface: { Make: (w, h) => ({ getCanvas: fakeCanvas, makeImageSnapshot: () => fakeImage(w, h) }) },
        PathBuilder: { Make: () => ({ moveTo() {}, lineTo() {}, close() {}, build: () => ({}) }) },
        Shader: { MakeTwoPointConicalGradient: () => ({}), MakeLinearGradient: () => ({}) },
        Data: { fromURI: async () => ({}) },
        Image: { MakeImageFromEncoded: () => fakeImage(1024, 1024) },
        Typeface: { MakeFreeTypeFaceFromData: () => ({}) }
    },
    BlendMode: { SrcOver: 3, SrcATop: 9, Multiply: 24 },
    FilterMode: { Nearest: 0, Linear: 1 },
    MipmapMode: { None: 0 },
    PaintStyle: { Fill: 0, Stroke: 1 },
    StrokeJoin: { Miter: 0, Round: 1 },
    TileMode: { Clamp: 0 }
};
const reactNative = { Image: { resolveAssetSource: () => ({ uri: 'file://fake' }) } };

// ---------- carrega os módulos do jogo (ESM) convertendo para CommonJS ----------
const origResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
    if (request === '@shopify/react-native-skia' || request === 'react-native') return request;
    if (request.endsWith('.ttf')) return 'fake-font';
    return origResolve.call(this, request, parent, ...rest);
};
require.cache['@shopify/react-native-skia'] = { id: 'skia', filename: 'skia', loaded: true, exports: skia };
require.cache['react-native'] = { id: 'rn', filename: 'rn', loaded: true, exports: reactNative };
require.cache['fake-font'] = { id: 'font', filename: 'font', loaded: true, exports: 1 };

function compile(module, filename) {
    let src = fs.readFileSync(filename, 'utf8');
    if (filename.endsWith('manifest.ts')) {
        // o manifesto só tem require() de imagens: troca por números
        src = src.replace(/require\('[^']+'\)/g, '1').replace(': Record<string, number>', '');
    }
    const out = babel.transformSync(src, {
        filename: filename.replace(/\.ts$/, '.js'),
        babelrc: false,
        configFile: false,
        plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')]
    });
    module._compile(out.code, filename);
}
require.extensions['.js'] = (function (orig) {
    return function (module, filename) {
        if (filename.startsWith(GAME)) return compile(module, filename);
        return orig(module, filename);
    };
})(require.extensions['.js']);
require.extensions['.ts'] = compile;

const engine = require(path.join(GAME, 'engine.js'));
const { S, keys } = require(path.join(GAME, 'core', 'state.js'));
const { LEVELS } = require(path.join(GAME, 'levels', 'index.js'));

// ---------- testes ----------
const out = [];
const events = [];
engine.setListener((type, data) => events.push([type, data]));

function frames(n, fn) {
    for (let i = 0; i < n; i++) {
        if (fn) fn(i);
        engine.step();
        engine.render(fakeCanvas());
    }
}

(async () => {
    // tela de celular comum em paisagem (800 x 360 pontos): o jogo fica com uns 1200 px de largura lógica
    const fit = engine.fitToScreen(800, 360);
    out.push(`tela 800x360: escala=${fit.scale.toFixed(3)} largura lógica=${fit.viewW}`);
    await engine.loadGame();
    await engine.preparePhase(1);
    const missing = require(path.join(GAME, 'assets', 'images.js')).missingImages();
    out.push(missing.length ? `IMAGENS QUE FALTAM em assets/game: ${missing.join(', ')}` : 'imagens: todas as que o jogo usa existem em assets/game');

    // 1) alcance das plataformas (mesma conta do tools/check.js do jogo web)
    engine.startPhase(1, 'hetero');
    const g = 0.65, v = 13.5, sp = 6.2, apex = v * v / (2 * g);
    const reach = dy => { if (dy > apex - 4) return -1; return sp * (v / g + Math.sqrt(2 * (apex - dy) / g)); };
    const surf = S.platforms.map(p => ({ x: p.x, y: p.y, w: p.w, t: p.type }));
    const can = (a, b) => {
        const gap = b.x >= a.x + a.w ? b.x - (a.x + a.w) : (a.x >= b.x + b.w ? a.x - (b.x + b.w) : 0);
        const r = reach(a.y - b.y);
        return r >= 0 && gap <= r * 0.92 + 15;
    };
    const start = surf.find(s => s.t === 'ground' && s.x === 0);
    const seen = new Set([start]);
    const q = [start];
    while (q.length) { const a = q.shift(); surf.forEach(b => { if (!seen.has(b) && can(a, b)) { seen.add(b); q.push(b); } }); }
    out.push(`F1: ${surf.length} superfícies, ${seen.size} alcançáveis, ${S.enemies.length} vilões, ${S.rings.length} alianças`);

    // 2) correr para a direita pulando: anda pela fase sem erros de código (vidas infinitas)
    let maxX = 0;
    frames(1500, i => {
        S.player.lives = 99;
        keys.right = true;
        keys.up = i % 40 < 2;
        keys.shoot = i % 30 === 0;
        maxX = Math.max(maxX, S.player.x);
    });
    keys.right = false; keys.up = false; keys.shoot = false;
    const hud = events.filter(e => e[0] === 'hud').pop();
    out.push(`corrida: chegou em x=${Math.round(maxX)}, estado=${S.gameState}, pontos=${S.player.score}, alianças=${S.player.rings}, avisos de HUD=${events.filter(e => e[0] === 'hud').length}, último HUD=${JSON.stringify(hud && hud[1])}`);

    // 3) derrota: perde a última vida
    engine.startPhase(1, 'hetero', { score: 1234, rings: 5, lives: 1 });
    S.player.invulnTimer = 0;
    require(path.join(GAME, 'entities', 'combat.js')).damagePlayer('teste de derrota');
    const lost = events.filter(e => e[0] === 'end').pop();
    out.push(`derrota: estado=${S.gameState} aviso=${JSON.stringify(lost && lost[1])}`);

    // 4) final: encosta na noiva, pedido, "SIM" e vitória (para cada casal)
    for (const couple of ['hetero', 'gay', 'lesbian']) {
        engine.startPhase(1, couple, { score: 1000, rings: 10, lives: 3 });
        const b = S.bride;
        b.x = 300; b.y = 476 - b.h; b.vx = 0;
        S.player.x = 280; S.player.y = b.y;
        let sawProposal = false;
        frames(900, () => { if (S.gameState === 'PROPOSAL') sawProposal = true; });
        const end = events.filter(e => e[0] === 'end').pop();
        out.push(`final (${couple}): pedido=${sawProposal} estado=${S.gameState} título="${LEVELS[1].finale.title(couple)}" resultado=${JSON.stringify(end && end[1])}`);
    }

    // 5) pular a cena final com um toque
    engine.startPhase(1, 'hetero');
    S.bride.x = 300; S.bride.y = 476 - S.bride.h; S.bride.vx = 0; S.player.x = 280; S.player.y = S.bride.y;
    frames(30);
    engine.skip();
    frames(3);
    out.push(`pular cena: estado=${S.gameState}`);
    // 6) fases 2 a 5: monta, anda, dispara os ataques e chega ao final de cada uma
    const combat = require(path.join(GAME, 'entities', 'combat.js'));
    for (const n of [2, 3, 4, 5]) {
        const L = LEVELS[n];
        await engine.preparePhase(n);
        engine.startPhase(n, 'hetero', { score: 0, rings: 0, lives: 3 });
        const types = {};
        S.enemies.forEach(e => { types[e.type] = (types[e.type] || 0) + 1; });
        const items = S.items.map(i => i.type).join(',');
        out.push(`F${n}: tema=${S.sceneTheme}, ${S.platforms.length} plataformas (${S.platforms.filter(p => p.move).length} móveis), vilões=${JSON.stringify(types)}, itens=${items}`);

        // corre pela fase com vidas infinitas, como na fase 1
        let shots = 0, bottles = 0, frozenSeen = false, bossSeen = false, bossMaxHp = 0, tint = 0, arena = false;
        let maxX2 = 0;
        frames(4000, i => {
            S.player.lives = 99;
            keys.right = true;
            keys.up = i % 40 < 2;
            keys.shoot = i % 30 === 0;
            maxX2 = Math.max(maxX2, S.player.x);
            shots = Math.max(shots, S.enemyShots.length);
            bottles = Math.max(bottles, S.enemyBottles.length);
            if (S.player.freeze > 0) frozenSeen = true;
            if (S.boss) { bossSeen = true; bossMaxHp = S.boss.maxHp; }
            tint = Math.max(tint, S.bossTint);
            if (S.bossArena) arena = true;
        });
        keys.right = false; keys.up = false; keys.shoot = false;
        out.push(`F${n} corrida: x=${Math.round(maxX2)}, estado=${S.gameState}, bolas de fogo=${shots}, garrafas=${bottles}, câmera congelou=${frozenSeen}, chefão=${bossSeen}${bossSeen ? ` (vida ${bossMaxHp}, céu ${tint.toFixed(2)}, arena=${arena})` : ''}`);

        // cada vilão que atira dispara quando o jogador chega perto
        engine.startPhase(n, 'hetero', { score: 0, rings: 0, lives: 3 });
        const shooter = S.enemies.find(e => e.type === 'cartao' || e.type === 'convidado');
        if (shooter) {
            S.player.x = shooter.x - 200; S.player.y = shooter.y + shooter.h - S.player.h;
            S.cameraX = S.player.x - 200;
            S.player.invulnTimer = 9999;
            let fired = 0;
            frames(400, () => { S.player.x = shooter.x - 200; fired = Math.max(fired, S.enemyShots.length + S.enemyBottles.length); });
            out.push(`F${n} ${shooter.type} atirou: ${fired > 0}`);
        }

        // câmera fotográfica congela os vilões
        if (S.items.some(i => i.type === 'camera')) {
            const cam = S.items.find(i => i.type === 'camera');
            S.player.x = cam.x - 20; S.player.y = cam.y - 20;
            frames(5);
            out.push(`F${n} câmera: congelou=${S.player.freeze > 0}, vilões parados=${S.enemies.every(e => e.frozen)}`);
        }

        // final: o pedido (ou a comemoração) até o resultado
        for (const couple of ['hetero', 'gay', 'lesbian']) {
            engine.startPhase(n, couple, { score: 1000, rings: 10, lives: 3 });
            const b = S.bride;
            if (L.brideMode === 'wait') { S.player.x = b.x - 70; } else { b.x = 300; b.vx = 0; S.player.x = 280; }
            S.player.y = b.y;
            S.enemies.forEach(e => { e.alive = false; e.deadT = 0; });
            S.bossSpawned = true;   // a luta com o chefão não faz parte deste teste
            let sawProposal = false;
            frames(1500, () => { S.player.x = Math.min(S.player.x + 3, b.x - 10); if (S.gameState === 'PROPOSAL') sawProposal = true; });
            const end = events.filter(e => e[0] === 'end').pop();
            out.push(`F${n} final (${couple}): pedido=${sawProposal} estado=${S.gameState} título="${L.finale.title(couple)}" venceu=${end && end[1].won}`);
        }
    }

    // 7) chefão: dano com beijos, limite do poder do buquê, fúria, ataques e morte
    {
        engine.startPhase(5, 'hetero', { score: 0, rings: 0, lives: 3 });
        const L5 = LEVELS[5];
        const lengthConfig = require(path.join(GAME, 'core', 'config.js'));
        S.player.x = L5.boss.at * (lengthConfig.LEVEL_LENGTH - 300) + 5;
        S.player.y = 300;
        S.cameraX = S.player.x - 300;
        frames(120);
        const b0 = S.boss;
        out.push(`chefão: apareceu=${!!b0}, estado=${b0 && b0.state}, vida=${b0 && b0.hp}/${b0 && b0.maxHp}`);
        if (b0) {
            let attacks = {};
            frames(900, () => { S.player.lives = 99; S.player.invulnTimer = 0; S.bossShots.forEach(s => { attacks[s.type] = true; }); });
            out.push(`chefão: ataques vistos=${Object.keys(attacks).join('+') || 'nenhum'}`);
            // poder do buquê: encosta nele várias vezes, só pode tirar 30%
            S.player.lives = 99;
            S.boss.state = 'idle';
            for (let k = 0; k < 20; k++) {
                S.player.power = 600; S.player.invulnTimer = 0;
                S.player.x = S.boss.x + 10; S.player.y = S.boss.y + 30;
                S.boss.iframes = 0;
                frames(1);
            }
            out.push(`chefão: após encostar com o buquê vida=${S.boss.hp}/${S.boss.maxHp} (mínimo esperado ${Math.ceil(S.boss.maxHp * 0.7)}), furioso=${S.boss.furious}, jogador arremessado=${S.player.knockT > 0 || S.player.power === 0}`);
            // beijos até a morte
            S.boss.hp = 1;
            S.projectiles.push({ x: S.boss.x + S.boss.w / 2, y: S.boss.y + S.boss.h / 2, vx: 0, vy: 0, radius: 10, life: 50 });
            frames(300);
            out.push(`chefão: derrotado=${!S.boss}, céu normal=${S.bossTint < 0.05}, arena liberada=${!S.bossArena}, vida extra no chão=${S.items.some(i => i.type === 'heart' && !i.collected)}`);
        }
    }
    out.push(`chamadas de desenho no último quadro (aprox.): ${drawCalls > 0 ? 'ok' : 'nenhuma!'}`);
    console.log(out.join('\n'));
})().catch(e => { console.error('ERRO:', e && e.stack || e); process.exit(1); });
