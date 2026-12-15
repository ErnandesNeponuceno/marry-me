/**
 * MARRY ME - Fase 1: dados do terreno, plataformas, itens, vilões e do final (pedido).
 * Os mesmos dados da fase 1 do jogo web.
 */
import { LEVEL_LENGTH } from '../core/config';
import { coupleHeads } from './couples';

const FASE1 = {
    name: 'FASE 1', seed: 2026, theme: 'day', brideMode: 'chase',
    waitText: 'ESTOU ESPERANDO NO ALTAR!',
    // Tela de vitória da fase (icons: nomes das imagens de img/ui)
    win: {
        title: (couple) => couple === 'gay' ? 'ELE DISSE SIM!' : 'ELA DISSE SIM!',
        icons: (couple) => { const h = coupleHeads(couple); return [h[0], 'anel', h[1], 'coracao']; },
        text: 'Agora falta juntar dinheiro para a festa.'
    },
    ground: [
        { start: 0,    end: 860,  lift: 0 },
        { start: 860,  end: 1150, lift: 48 },
        { start: 1270, end: 1900, lift: 0 },
        { start: 1900, end: 2350, lift: 64 },
        { start: 2490, end: 3050, lift: 0 },
        { start: 3050, end: 3350, lift: 48 },
        { start: 3350, end: 3650, lift: 0 },
        { start: 3800, end: 4300, lift: 0 },
        { start: 4300, end: 4700, lift: 64 },
        { start: 4700, end: 5100, lift: 0 },
        { start: 5240, end: 6300, lift: 0 },
        { start: 6300, end: 6600, lift: 48 },       // colina: sobe em dois degraus...
        { start: 6600, end: 7200, lift: 96 },       // ...topo...
        { start: 7200, end: 7450, lift: 48 },       // ...e desce
        { start: 7450, end: 7700, lift: 0 },
        { start: 7860, end: LEVEL_LENGTH + 600, lift: 0 }
    ],
    plats: [
        { x: 350, y: 340, w: 140, type: 'brick' },
        { x: 620, y: 270, w: 160, type: 'brick' },
        { x: 920, y: 310, w: 120, type: 'brick' },
        { x: 1165, y: 360, w: 120, type: 'cloud' },
        { x: 1450, y: 320, w: 180, type: 'brick' },
        { x: 1750, y: 240, w: 150, type: 'brick' },
        { x: 2050, y: 300, w: 160, type: 'brick' },
        { x: 2360, y: 350, w: 120, type: 'cloud' },
        { x: 2680, y: 310, w: 200, type: 'brick' },
        { x: 3020, y: 230, w: 160, type: 'brick' },
        { x: 3350, y: 320, w: 180, type: 'brick' },
        { x: 3670, y: 350, w: 120, type: 'cloud' },
        { x: 4000, y: 300, w: 200, type: 'brick' },
        { x: 4350, y: 220, w: 180, type: 'brick' },
        { x: 4700, y: 310, w: 200, type: 'brick' },
        { x: 5110, y: 350, w: 120, type: 'cloud' },
        { x: 5420, y: 340, w: 220, type: 'brick' },
        { x: 5800, y: 250, w: 220, type: 'brick' },
        { x: 6700, y: 255, w: 200, type: 'brick' },
        { x: 7050, y: 250, w: 180, type: 'brick' },
        { x: 7330, y: 300, w: 140, type: 'brick' },
        { x: 7730, y: 350, w: 120, type: 'cloud' },
        { x: 8000, y: 340, w: 200, type: 'brick' }
    ],
    items: [
        { type: 'bouquet', x: 1825, y: 155 },
        { type: 'bouquet', x: 3100, y: 145 },
        { type: 'bouquet', x: 4440, y: 135 },
        { type: 'bouquet', x: 5910, y: 165 },
        { type: 'bouquet', x: 6800, y: 170 },
        { type: 'heart', x: 8390, y: 350 },
        { type: 'heart', x: 700, y: 190 },
        { type: 'heart', x: 2780, y: 230 },
        { type: 'heart', x: 4100, y: 220 },
        { type: 'heart', x: 5530, y: 260 }
    ],
    enemies: [
        { x: 750, minX: 600, maxX: 850, type: 'boleto' },
        { x: 1600, minX: 1400, maxX: 1850, type: 'parente' },
        { x: 2150, minX: 1950, maxX: 2300, type: 'boleto' },
        { x: 2900, minX: 2600, maxX: 3000, type: 'chefe' },
        { x: 3450, minX: 3400, maxX: 3620, type: 'parente' },
        { x: 4000, minX: 3850, maxX: 4250, type: 'chefe' },
        { x: 4850, minX: 4750, maxX: 5050, type: 'boleto' },
        { x: 5650, minX: 5400, maxX: 6100, type: 'parente' },
        { x: 6100, minX: 6000, maxX: 6280, type: 'chefe' },
        { x: 6700, minX: 6620, maxX: 6880, type: 'boleto' },
        { x: 7330, minX: 7220, maxX: 7430, type: 'chefe' },
        { x: 8100, minX: 7900, maxX: 8250, type: 'parente' }
    ],

    // Final da fase: roteiro do pedido e título grande
    finale: {
        script: [
            { t: 120, who: 'VOCÊ', text: 'Atravessei boletos, chefes e tias curiosas...' },
            { t: 230, who: 'VOCÊ', text: 'Tudo para te fazer uma pergunta.' },
            { t: 330, who: 'VOCÊ', text: 'Quer casar comigo?' },
            { t: 450, who: 'AMOR', text: 'SIM! MIL VEZES SIM!' }
        ],
        kneel: true,                                   // o jogador se ajoelha com a caixinha de aliança
        title: (couple) => couple === 'gay' ? 'ELE DISSE SIM!' : 'ELA DISSE SIM!'
    }
};

export default FASE1;
