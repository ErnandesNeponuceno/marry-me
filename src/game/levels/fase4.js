/**
 * MARRY ME - Fase 4: dados do terreno, plataformas, itens, vilões e do final.
 * Os mesmos dados da fase 4 do jogo web.
 */
import { LEVEL_LENGTH } from '../core/config';
import { coupleHeads } from './couples';

// Fase 4: o grande dia, de manhã cedo. O noivo esqueceu de comprar o terno!
// - Manhã cedo: céu azul claro com o sol baixo.
// - O noivo corre sozinho o percurso todo e, no final, um terno espera por ele.
// - Os vilões são os mesmos da fase 3, mas o chefe toma o lugar da tia.
// - O cartão atira 20% mais rápido (cardCool).
// - Algumas plataformas andam na horizontal (indo e voltando) e algumas nuvens sobem e descem
//   (campo move: { axis, range, speed, phase }, ver scenes/play.js).
const FASE4 = {
    name: 'FASE 4', seed: 2029, theme: 'morning', brideMode: 'wait', suit: true,
    cardCool: 116,
    loveLabel: 'DISTÂNCIA ATÉ O TERNO',
    waitText: '',   // o terno não fala: sem balão
    win: {
        title: () => 'AGORA SIM, É HOJE!',
        icons: (couple) => { const h = coupleHeads(couple); return [h[0], 'anel', h[1], 'coracao']; },
        text: 'O terno chegou a tempo! Agora é só ir ao altar dizer SIM.'
    },
    ground: [
        { start: 0,    end: 760,  lift: 0 },
        // buraco de 500 px (a plataforma flutuante e a nuvem são o caminho)
        { start: 1260, end: 1760, lift: 0 },
        { start: 1760, end: 2060, lift: 64 },
        { start: 2060, end: 2360, lift: 96 },
        { start: 2360, end: 2700, lift: 48 },
        // buraco de 400 px (2 nuvens, alturas diferentes)
        { start: 3100, end: 4360, lift: 0 },
        // buraco de 280 px (1 nuvem)
        { start: 4640, end: 5060, lift: 48 },
        { start: 5060, end: 5360, lift: 96 },
        { start: 5360, end: 5860, lift: 48 },
        // buraco de 560 px (3 nuvens que sobem e descem)
        { start: 6420, end: 6960, lift: 0 },
        { start: 6960, end: 7260, lift: 64 },
        // buraco de 260 px (1 nuvem)
        { start: 7520, end: LEVEL_LENGTH + 600, lift: 0 }
    ],
    plats: [
        { x: 300, y: 340, w: 160, type: 'brick' },
        { x: 560, y: 270, w: 160, type: 'brick', move: { axis: 'x', range: 60, speed: 0.02, phase: 0 } },
        { x: 780, y: 260, w: 140, type: 'brick' },
        { x: 1070, y: 350, w: 120, type: 'cloud', move: { axis: 'y', range: 40, speed: 0.028, phase: 0 } },
        { x: 1320, y: 340, w: 180, type: 'brick' },
        { x: 1600, y: 250, w: 150, type: 'brick', move: { axis: 'x', range: 70, speed: 0.02, phase: 1.5 } },
        { x: 1850, y: 250, w: 160, type: 'brick' },
        { x: 2150, y: 230, w: 160, type: 'brick' },
        { x: 2420, y: 300, w: 140, type: 'brick' },
        { x: 2760, y: 350, w: 120, type: 'cloud' },
        { x: 2960, y: 290, w: 120, type: 'cloud', move: { axis: 'y', range: 40, speed: 0.028, phase: 1.2 } },
        { x: 3180, y: 340, w: 180, type: 'brick' },
        { x: 3460, y: 260, w: 160, type: 'brick', move: { axis: 'x', range: 70, speed: 0.02, phase: 3 } },
        { x: 3710, y: 250, w: 160, type: 'brick' },
        { x: 4010, y: 340, w: 180, type: 'brick' },
        { x: 4440, y: 350, w: 120, type: 'cloud', move: { axis: 'y', range: 40, speed: 0.028, phase: 2.4 } },
        { x: 4710, y: 300, w: 150, type: 'brick' },
        { x: 5110, y: 250, w: 160, type: 'brick', move: { axis: 'x', range: 80, speed: 0.02, phase: 0.8 } },
        { x: 5460, y: 300, w: 150, type: 'brick' },
        { x: 5920, y: 300, w: 120, type: 'cloud', move: { axis: 'y', range: 35, speed: 0.028, phase: 0 } },
        { x: 6105, y: 370, w: 120, type: 'cloud', move: { axis: 'y', range: 30, speed: 0.028, phase: 3.14 } },
        { x: 6290, y: 320, w: 120, type: 'cloud', move: { axis: 'y', range: 35, speed: 0.028, phase: 1.6 } },
        { x: 6510, y: 340, w: 180, type: 'brick' },
        { x: 6780, y: 260, w: 160, type: 'brick' },
        { x: 6980, y: 220, w: 160, type: 'brick' },
        { x: 7330, y: 205, w: 120, type: 'cloud', move: { axis: 'y', range: 40, speed: 0.028, phase: 1.8 } },
        { x: 7610, y: 340, w: 180, type: 'brick' },
        { x: 7910, y: 270, w: 160, type: 'brick' },
        // bloco de terra flutuando (vão de 28 px até o chão, pequeno demais para passar) e, sobre ele,
        // uma plataforma com vão de 28 px. O jogador só passa por cima.
        { x: 8100, y: 314, w: 300, h: 118, type: 'block' },
        { x: 8160, y: 258, w: 230, type: 'brick' },
        // degrau do outro lado, também flutuando (o vão sob o bloco continua por baixo dele): permite voltar para cima
        { x: 8400, y: 370, w: 100, h: 62, type: 'block' }
    ],
    items: [
        { type: 'camera', x: 1930, y: 165 },
        { type: 'camera', x: 5190, y: 165 },
        { type: 'camera', x: 7990, y: 185 },
        { type: 'heart', x: 1410, y: 260 },
        { type: 'heart', x: 3540, y: 180 },
        { type: 'heart', x: 4785, y: 220 },
        { type: 'heart', x: 8560, y: 350 }
    ],
    enemies: [
        { x: 400, minX: 320, maxX: 740, type: 'convidado' },
        { x: 1450, minX: 1300, maxX: 1740, type: 'cartao' },
        { x: 1900, minX: 1790, maxX: 2040, type: 'convidado' },
        { x: 2500, minX: 2380, maxX: 2680, type: 'chefe' },
        { x: 3360, minX: 3140, maxX: 3600, type: 'cartao' },
        { x: 3670, minX: 3640, maxX: 3780, type: 'chefe' },
        { x: 3820, minX: 3790, maxX: 3920, type: 'convidado' },
        { x: 4110, minX: 3950, maxX: 4340, type: 'cartao' },
        { x: 4860, minX: 4660, maxX: 5040, type: 'chefe' },
        { x: 5560, minX: 5380, maxX: 5840, type: 'convidado' },
        { x: 6610, minX: 6440, maxX: 6940, type: 'cartao' },
        { x: 7760, minX: 7540, maxX: 8040, type: 'convidado' },
        { x: 8200, minX: 8170, maxX: 8380, type: 'chefe', platY: 258 }   // em cima da última plataforma
    ],

    // Final da fase: o terno esperando por ele
    finale: {
        script: [
            { t: 120, who: 'VOCÊ', text: 'Meu terno! Chegou a tempo!' },
            { t: 280, who: 'VOCÊ', text: (g) => g === 'female' ? 'Agora sim estou pronta para o grande dia!' : 'Agora sim estou pronto para o grande dia!' },
            { t: 450, who: 'VOCÊ', text: 'É HOJE! VAMOS NOS CASAR!' }
        ],
        kneel: false,
        title: () => 'GRANDE DIA CHEGOU!'
    }
};

export default FASE4;
