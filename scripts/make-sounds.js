/**
 * Gera os efeitos sonoros (WAV 8 bits-like, 22 kHz, mono) em assets/sounds, com as mesmas notas
 * que o jogo web toca com o Tone.js. Rode com: npm run make-sounds
 */
const fs = require('fs');
const path = require('path');

const RATE = 22050;
const OUT = path.join(__dirname, '..', 'assets', 'sounds');

const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function freq(note) {
    const m = /^([A-G])(#?)(\d)$/.exec(note);
    const n = SEMI[m[1]] + (m[2] ? 1 : 0) + (Number(m[3]) + 1) * 12;
    return 440 * Math.pow(2, (n - 69) / 12);
}

// duração em segundos (120 bpm: 4n = 0,5 s)
const DUR = { '64n': 1 / 32, '32n': 1 / 16, '16n': 1 / 8, '8n': 1 / 4, '4n': 1 / 2, '2n': 1 };

function wave(type, ph) {
    const x = ph - Math.floor(ph);
    if (type === 'square') return x < 0.5 ? 1 : -1;
    if (type === 'triangle') return 4 * Math.abs(x - 0.5) - 1;
    // 'soft': seno com um pouco de triângulo, som arredondado de flauta/caixinha
    if (type === 'soft') return 0.8 * Math.sin(2 * Math.PI * x) + 0.2 * (4 * Math.abs(x - 0.5) - 1);
    return Math.sin(2 * Math.PI * x);
}

// notes: [{ n, d, t }] (nota, duração, início em segundos)
function render(notes, opts) {
    const { type, gain, a, dec, sus, rel } = opts;
    let total = 0;
    notes.forEach(o => { total = Math.max(total, o.t + DUR[o.d] + rel + 0.05); });
    const buf = new Float32Array(Math.ceil(total * RATE));
    notes.forEach(o => {
        const f = freq(o.n);
        const len = DUR[o.d];
        const start = Math.round(o.t * RATE);
        const n = Math.round((len + rel) * RATE);
        for (let i = 0; i < n && start + i < buf.length; i++) {
            const t = i / RATE;
            let env;
            if (t < a) env = t / a;
            else if (t < a + dec) env = 1 - (1 - sus) * ((t - a) / dec);
            else env = sus;
            if (t > len) env *= Math.max(0, 1 - (t - len) / rel);
            buf[start + i] += wave(type, f * t) * env * gain;
        }
    });
    // filtro passa-baixa simples: tira o brilho áspero dos agudos
    const k = opts.lp || 0.35;
    let y = 0;
    for (let i = 0; i < buf.length; i++) { y += k * (buf[i] - y); buf[i] = y; }
    return buf;
}

function writeWav(name, samples) {
    const data = Buffer.alloc(samples.length * 2);
    for (let i = 0; i < samples.length; i++) {
        const v = Math.max(-1, Math.min(1, samples[i]));
        data.writeInt16LE(Math.round(v * 32767), i * 2);
    }
    const head = Buffer.alloc(44);
    head.write('RIFF', 0);
    head.writeUInt32LE(36 + data.length, 4);
    head.write('WAVEfmt ', 8);
    head.writeUInt32LE(16, 16);
    head.writeUInt16LE(1, 20);
    head.writeUInt16LE(1, 22);
    head.writeUInt32LE(RATE, 24);
    head.writeUInt32LE(RATE * 2, 28);
    head.writeUInt16LE(2, 32);
    head.writeUInt16LE(16, 34);
    head.write('data', 36);
    head.writeUInt32LE(data.length, 40);
    fs.mkdirSync(OUT, { recursive: true });
    fs.writeFileSync(path.join(OUT, name + '.wav'), Buffer.concat([head, data]));
}

// efeitos curtos: sintetizador quadrado do jogo web (cada nota começa um pouco depois da anterior)
const SQ = { type: 'soft', gain: 0.2, a: 0.02, dec: 0.12, sus: 0.25, rel: 0.22, lp: 0.3 };
const seq = (list, step, d) => list.map((n, i) => ({ n, d, t: i * step }));

const FX = {
    jump: [{ n: 'C4', d: '16n', t: 0 }, { n: 'G4', d: '16n', t: 0.06 }],
    ring: [{ n: 'B5', d: '32n', t: 0 }, { n: 'E6', d: '16n', t: 0.05 }],
    heart: [{ n: 'E5', d: '16n', t: 0 }, { n: 'G5', d: '16n', t: 0.05 }],
    hit: [{ n: 'A3', d: '8n', t: 0 }, { n: 'F3', d: '8n', t: 0.09 }],
    stomp: [{ n: 'C4', d: '16n', t: 0 }, { n: 'G4', d: '16n', t: 0.05 }],
    fire: [{ n: 'E4', d: '16n', t: 0 }, { n: 'A3', d: '8n', t: 0.07 }],
    charge: seq(['C4', 'E4', 'G4'], 0.07, '32n'),
    shutter: [{ n: 'C6', d: '64n', t: 0 }, { n: 'G5', d: '32n', t: 0.05 }, { n: 'C5', d: '16n', t: 0.1 }],
    throw: [{ n: 'E4', d: '32n', t: 0 }, { n: 'A4', d: '32n', t: 0.06 }],
    glass: [{ n: 'E5', d: '32n', t: 0 }, { n: 'B5', d: '32n', t: 0.04 }, { n: 'G5', d: '32n', t: 0.08 }],
    bouquet: seq(['C5', 'E5', 'G5', 'C6', 'E6', 'G6'], 0.06, '16n'),
    life: seq(['G4', 'C5', 'E5', 'G5', 'C6'], 0.07, '16n'),
    firework: [{ n: 'C3', d: '16n', t: 0 }, { n: 'A5', d: '16n', t: 0.12 }]
};
Object.keys(FX).forEach(k => writeWav(k, render(FX[k], SQ)));

// Câmera retrô (8 bits): dois "cliques" de ruído e dois bipes de onda quadrada, com a resolução reduzida
function retroShutter() {
    const buf = new Float32Array(Math.ceil(0.34 * RATE));
    let seed = 12345;
    const noise = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x3fffffff - 1; };
    const click = (t0, len, gain) => {
        const s = Math.round(t0 * RATE), n = Math.round(len * RATE);
        for (let i = 0; i < n; i++) buf[s + i] += noise() * gain * Math.exp(-i / (n * 0.28));
    };
    const blip = (t0, len, f0, f1, gain, duty) => {
        const s = Math.round(t0 * RATE), n = Math.round(len * RATE);
        let ph = 0;
        for (let i = 0; i < n; i++) {
            const f = f0 + (f1 - f0) * (i / n);
            ph += f / RATE;
            const env = Math.min(1, i / (RATE * 0.004)) * Math.exp(-i / (n * 0.6));
            buf[s + i] += ((ph % 1) < duty ? 1 : -1) * gain * env;
        }
    };
    click(0, 0.03, 0.5);              // obturador abre
    blip(0.045, 0.07, 1320, 1760, 0.22, 0.25);
    click(0.13, 0.05, 0.4);           // obturador fecha
    blip(0.18, 0.12, 880, 660, 0.2, 0.5);
    // estilo 8 bits: troca de amostra a cada 3 e só 32 níveis de volume
    let hold = 0;
    for (let i = 0; i < buf.length; i++) {
        if (i % 3 === 0) hold = Math.round(buf[i] * 16) / 16;
        buf[i] = hold;
    }
    // filtro leve, para não ficar áspero
    let y = 0;
    for (let i = 0; i < buf.length; i++) { y += 0.45 * (buf[i] - y); buf[i] = y * 0.6; }
    return buf;
}
writeWav('shutter', retroShutter());

// ---- ruídos: vidro quebrando e bola de fogo ----
function makeNoise(seed0) {
    let seed = seed0;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    return { rnd, noise: () => rnd() * 2 - 1 };
}

function normalize(buf, peak) {
    let m = 0;
    for (let i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i]));
    if (m > 0) for (let i = 0; i < buf.length; i++) buf[i] *= peak / m;
    return buf;
}

// Vidro: estouro de ruído agudo no começo e vários cacos tilintando, cada um num tom alto diferente
function glassBreak() {
    const { rnd, noise } = makeNoise(777);
    const buf = new Float32Array(Math.ceil(0.7 * RATE));
    // estouro: ruído com os graves cortados (passa-alta), some em 0,1 s
    let lo = 0;
    for (let i = 0; i < Math.round(0.14 * RATE); i++) {
        const x = noise();
        lo += 0.25 * (x - lo);
        buf[i] += (x - lo) * 0.9 * Math.exp(-i / (RATE * 0.03));
    }
    // cacos: pequenos "plins" agudos que caem em quantidade e volume
    for (let k = 0; k < 22; k++) {
        const t0 = Math.pow(rnd(), 1.6) * 0.5;
        const f = 2400 + rnd() * 4200;
        const n = Math.round((0.04 + rnd() * 0.12) * RATE);
        const amp = 0.38 * (1 - t0 / 0.6) * (0.5 + rnd() * 0.5);
        const s = Math.round(t0 * RATE);
        for (let i = 0; i < n && s + i < buf.length; i++) {
            buf[s + i] += Math.sin(2 * Math.PI * f * i / RATE) * amp * Math.exp(-i / (n * 0.25));
        }
    }
    return normalize(buf, 0.6);
}

// Fogo: sopro grave que cresce e some (ruído filtrado), estalinhos de brasa e um ronco por baixo
function fireWhoosh() {
    const { rnd, noise } = makeNoise(4242);
    const len = 0.6;
    const buf = new Float32Array(Math.ceil(len * RATE));
    let y = 0;
    for (let i = 0; i < buf.length; i++) {
        const t = i / RATE;
        const k = 0.03 + 0.2 * Math.sin(Math.PI * Math.min(1, t / len) ** 0.7);   // o filtro abre e fecha
        y += k * (noise() - y);
        const env = Math.min(1, t / 0.05) * Math.exp(-t / 0.28);
        buf[i] += y * env * 3.2;
        // ronco grave
        buf[i] += Math.sin(2 * Math.PI * (85 - 30 * t) * t) * 0.35 * env;
    }
    // estalinhos de brasa
    for (let c = 0; c < 16; c++) {
        const t0 = rnd() * 0.5;
        const s = Math.round(t0 * RATE);
        const n = Math.round((0.002 + rnd() * 0.004) * RATE);
        const amp = 0.55 * (1 - t0 / 0.6) * (0.4 + rnd() * 0.6);
        for (let i = 0; i < n; i++) buf[s + i] += noise() * amp * Math.exp(-i / (n * 0.5));
    }
    return normalize(buf, 0.6);
}
writeWav('glass', glassBreak());
writeWav('fire', fireWhoosh());

// Arremesso: "fiuuu" de algo cortando o ar. Ruído passa-banda cujo centro sobe e desce,
// com volume em forma de sino (o objeto passa perto e se afasta)
function throwSwoosh() {
    const { noise } = makeNoise(99);
    const len = 0.34;
    const buf = new Float32Array(Math.ceil(len * RATE));
    let lo = 0, lo2 = 0;
    for (let i = 0; i < buf.length; i++) {
        const t = i / len / RATE;                         // 0 a 1
        const centro = 0.04 + 0.2 * Math.sin(Math.PI * t) ** 1.2;   // frequência do filtro: sobe e desce
        const x = noise();
        lo += centro * (x - lo);                          // passa-baixa
        lo2 += centro * 0.5 * (x - lo2);                  // passa-baixa mais fechado: a diferença é a banda
        const band = lo - lo2;
        const env = Math.sin(Math.PI * t) ** 1.5;
        buf[i] = band * env;
    }
    return normalize(buf, 0.55);
}
writeWav('throw', throwSwoosh());

// Pulo: tom que sobe rápido (o "uip" de quem sai do chão), suave e curto.
// A frequência sobe em curva, mais rápido no começo, e o volume cai no fim.
function jumpGlide() {
    const len = 0.22;
    const buf = new Float32Array(Math.ceil((len + 0.04) * RATE));
    let ph = 0, y = 0;
    for (let i = 0; i < buf.length; i++) {
        const t = Math.min(1, i / RATE / len);
        const f = 280 + 520 * (1 - Math.pow(1 - t, 2.2));   // 280 Hz -> 800 Hz
        ph += f / RATE;
        const env = Math.min(1, i / (RATE * 0.012)) * Math.pow(1 - t, 0.8);
        buf[i] = wave('soft', ph) * env * 0.3;
        y += 0.5 * (buf[i] - y);
        buf[i] = y;
    }
    return buf;
}
writeWav('jump', jumpGlide());

// Gera um tom com frequência que desliza (f0 -> f1) e volume com ataque rápido e queda
function glideTone(buf, t0, len, f0, f1, gain, shape, curve) {
    const s = Math.round(t0 * RATE), n = Math.round(len * RATE);
    let ph = 0;
    for (let i = 0; i < n && s + i < buf.length; i++) {
        const t = i / n;
        ph += (f0 + (f1 - f0) * t) / RATE;
        const env = Math.min(1, i / (RATE * 0.006)) * Math.pow(1 - t, curve || 1.5);
        buf[s + i] += wave(shape || 'soft', ph) * env * gain;
    }
}

function smooth(buf, k) {
    let y = 0;
    for (let i = 0; i < buf.length; i++) { y += k * (buf[i] - y); buf[i] = y; }
    return buf;
}

// Beijo lançado: um "smack" de beijo (estalinho de lábios que sobe de tom) seguido de um brilho fofo
function kissSound() {
    const { noise } = makeNoise(31);
    const buf = new Float32Array(Math.ceil(0.34 * RATE));
    glideTone(buf, 0, 0.07, 420, 1250, 0.45, 'sine', 2);          // o estalo do beijo
    for (let i = 0; i < Math.round(0.012 * RATE); i++) buf[i] += noise() * 0.25 * Math.exp(-i / (RATE * 0.004));   // sopro dos lábios
    glideTone(buf, 0.09, 0.2, 1568, 1568, 0.18, 'sine', 2.5);     // brilho (sol agudo)
    glideTone(buf, 0.14, 0.18, 2093, 2093, 0.12, 'sine', 2.5);    // brilho mais agudo (dó)
    return normalize(smooth(buf, 0.6), 0.5);
}
writeWav('heart', kissSound());

// Dano: um "toc" grave de pancada, ruído abafado e um "ai" que desce de tom (suave, sem agudos)
function hurtSound() {
    const { noise } = makeNoise(555);
    const buf = new Float32Array(Math.ceil(0.42 * RATE));
    glideTone(buf, 0, 0.16, 190, 60, 0.7, 'sine', 1.8);           // pancada
    const nz = new Float32Array(Math.round(0.08 * RATE));
    for (let i = 0; i < nz.length; i++) nz[i] = noise() * Math.exp(-i / (RATE * 0.02));
    smooth(nz, 0.12).forEach((v, i) => { buf[i] += v * 1.6; });   // impacto abafado
    glideTone(buf, 0.04, 0.34, 520, 230, 0.32, 'soft', 1.2);      // "ai": o tom cai
    return normalize(smooth(buf, 0.45), 0.55);
}
writeWav('hit', hurtSound());

// Fogos de artifício: assobio do foguete subindo, estouro grave e chuva de estalinhos
function fireworkSound() {
    const { rnd, noise } = makeNoise(2024);
    const buf = new Float32Array(Math.ceil(0.95 * RATE));
    // 1) assobio subindo (0 a 0,22 s)
    glideTone(buf, 0, 0.22, 700, 2300, 0.14, 'sine', 0.6);
    // 2) estouro: pancada grave + ruído abafado (a partir de 0,22 s)
    const t0 = 0.22;
    glideTone(buf, t0, 0.3, 130, 45, 0.75, 'sine', 2);
    const boom = new Float32Array(Math.round(0.25 * RATE));
    for (let i = 0; i < boom.length; i++) boom[i] = noise() * Math.exp(-i / (RATE * 0.07));
    smooth(boom, 0.18).forEach((v, i) => { buf[Math.round(t0 * RATE) + i] += v * 2.2; });
    // 3) estalinhos das faíscas caindo (de 0,3 s a 0,9 s), cada vez menos
    for (let c = 0; c < 38; c++) {
        const tc = 0.3 + Math.pow(rnd(), 1.4) * 0.6;
        const s = Math.round(tc * RATE);
        const n = Math.round((0.0015 + rnd() * 0.003) * RATE);
        const amp = 0.4 * (1 - (tc - 0.3) / 0.7) * (0.4 + rnd() * 0.6);
        let lo = 0;
        for (let i = 0; i < n && s + i < buf.length; i++) {
            const x = noise();
            lo += 0.4 * (x - lo);
            buf[s + i] += (x - lo) * amp * Math.exp(-i / (n * 0.5));   // só os agudos do ruído
        }
    }
    return normalize(smooth(buf, 0.5), 0.55);
}
writeWav('firework', fireworkSound());

// caixinha de música do pedido (sino)
const BELL = { type: 'sine', gain: 0.22, a: 0.01, dec: 0.6, sus: 0, rel: 0.9, lp: 0.4 };
writeWav('proposal', render(
    seq(['E5', 'G5', 'C6', 'B5', 'G5', 'A5', 'C6', 'E6', 'D6', 'B5', 'G5', 'C6'], 0.45, '8n'), BELL));

// Marcha Nupcial simplificada
const TRI = { type: 'soft', gain: 0.2, a: 0.03, dec: 0.15, sus: 0.6, rel: 0.35, lp: 0.3 };
writeWav('win', render([
    { n: 'C4', t: 0, d: '8n' }, { n: 'F4', t: 0.25, d: '4n' }, { n: 'F4', t: 0.6, d: '4n' },
    { n: 'F4', t: 0.95, d: '2n' }, { n: 'C4', t: 1.5, d: '8n' }, { n: 'G4', t: 1.75, d: '4n' },
    { n: 'E4', t: 2.1, d: '4n' }, { n: 'F4', t: 2.45, d: '2n' }
], TRI));

console.log('sons gerados em assets/sounds');
