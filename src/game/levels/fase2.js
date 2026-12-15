/**
 * MARRY ME - Fase 2: dados do terreno, plataformas, itens, vilões e do final.
 * Os mesmos dados da fase 2 do jogo web.
 */
import { LEVEL_LENGTH } from '../core/config';
import { coupleHeads } from './couples';

// Fase 2: o cartão de crédito (que atira bolas de fogo) toma o lugar do boleto.
// O(a) parceiro(a) espera na frente do castelo, pois o pedido já foi aceito.
const FASE2 = {
    name: 'FASE 2', seed: 2027, theme: 'dusk', brideMode: 'wait',
    waitText: 'ESTOU ESPERANDO NA FESTA!',
    win: {
        title: () => 'FESTA GARANTIDA!',
        icons: (couple) => { const h = coupleHeads(couple); return [h[0], 'brinde', h[1]]; },
        text: 'Vocês economizaram e vão fazer a festa dos sonhos!'
    },
    ground: [
        { start: 0,    end: 700,  lift: 0 },
        { start: 700,  end: 1000, lift: 48 },
        { start: 1150, end: 1700, lift: 0 },
        { start: 1700, end: 1950, lift: 64 },
        { start: 1950, end: 2250, lift: 112 },
        { start: 2250, end: 2450, lift: 64 },
        { start: 2450, end: 2900, lift: 0 },
        { start: 3050, end: 3600, lift: 48 },
        { start: 3600, end: 3900, lift: 0 },
        { start: 4060, end: 4500, lift: 0 },
        { start: 4500, end: 4800, lift: 64 },
        { start: 4800, end: 5100, lift: 96 },
        { start: 5100, end: 5400, lift: 48 },
        { start: 5400, end: 5700, lift: 0 },
        { start: 5850, end: 6400, lift: 0 },
        { start: 6400, end: 6700, lift: 48 },
        { start: 6700, end: 7000, lift: 0 },
        { start: 7150, end: 7600, lift: 0 },
        { start: 7600, end: 7900, lift: 64 },
        { start: 7900, end: 8100, lift: 0 },
        { start: 8100, end: LEVEL_LENGTH + 600, lift: 0 }
    ],
    plats: [
        { x: 300, y: 330, w: 160, type: 'brick' },
        { x: 560, y: 270, w: 160, type: 'brick' },
        { x: 1250, y: 340, w: 180, type: 'brick' },
        { x: 1560, y: 250, w: 150, type: 'brick' },
        { x: 2000, y: 230, w: 160, type: 'brick' },
        { x: 2500, y: 320, w: 200, type: 'brick' },
        { x: 2915, y: 350, w: 120, type: 'cloud' },
        { x: 3150, y: 230, w: 180, type: 'brick' },
        { x: 3400, y: 300, w: 160, type: 'brick' },
        { x: 3925, y: 350, w: 120, type: 'cloud' },
        { x: 4150, y: 320, w: 180, type: 'brick' },
        { x: 4600, y: 250, w: 150, type: 'brick' },
        { x: 5050, y: 260, w: 160, type: 'brick' },
        { x: 5500, y: 320, w: 180, type: 'brick' },
        { x: 5950, y: 340, w: 200, type: 'brick' },
        { x: 6450, y: 290, w: 160, type: 'brick' },
        { x: 6750, y: 320, w: 180, type: 'brick' },
        { x: 7015, y: 350, w: 120, type: 'cloud' },
        { x: 7250, y: 330, w: 180, type: 'brick' },
        { x: 7650, y: 270, w: 200, type: 'brick' },
        { x: 8000, y: 320, w: 160, type: 'brick' }
    ],
    items: [
        { type: 'bouquet', x: 2080, y: 145 },
        { type: 'bouquet', x: 5130, y: 175 },
        { type: 'bouquet', x: 7750, y: 185 },
        { type: 'heart', x: 1340, y: 260 },
        { type: 'heart', x: 3480, y: 220 },
        { type: 'heart', x: 6050, y: 260 },
        { type: 'heart', x: 8080, y: 240 }
    ],
    enemies: [
        { x: 850, minX: 720, maxX: 980, type: 'chefe' },
        { x: 1400, minX: 1200, maxX: 1650, type: 'cartao' },
        { x: 2100, minX: 1980, maxX: 2230, type: 'parente' },
        { x: 2650, minX: 2480, maxX: 2880, type: 'cartao' },
        { x: 3300, minX: 3080, maxX: 3580, type: 'cartao' },
        { x: 4250, minX: 4100, maxX: 4480, type: 'chefe' },
        { x: 4950, minX: 4820, maxX: 5080, type: 'cartao' },
        { x: 5550, minX: 5420, maxX: 5680, type: 'parente' },
        { x: 6100, minX: 5900, maxX: 6380, type: 'cartao' },
        { x: 6550, minX: 6420, maxX: 6680, type: 'chefe' },
        { x: 7350, minX: 7180, maxX: 7580, type: 'cartao' },
        { x: 8200, minX: 8120, maxX: 8450, type: 'parente' }
    ],

    // Final da fase: comemoração da economia e da festa
    finale: {
        script: [
            { t: 120, who: 'VOCÊ', text: 'Juntamos o bastante para a nossa festa!' },
            { t: 280, who: 'VOCÊ', text: 'Vamos fazer o casamento dos sonhos?' },
            { t: 450, who: 'AMOR', text: 'SIM! VAI SER INESQUECÍVEL!' }
        ],
        kneel: false,
        title: () => 'VAI TER FESTA!'
    }
};

export default FASE2;
