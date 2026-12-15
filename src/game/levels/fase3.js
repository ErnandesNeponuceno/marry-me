/**
 * MARRY ME - Fase 3: dados do terreno, plataformas, itens, vilões e do final.
 * Os mesmos dados da fase 3 do jogo web.
 */
import { LEVEL_LENGTH } from '../core/config';
import { coupleHeads } from './couples';

// Fase 3: a busca pelos fornecedores da festa (fotógrafo, salão de festas e buffet).
// - Cenário noturno, quase um céu estrelado.
// - Buracos mais largos, com até duas nuvens para atravessar.
// - A câmera fotográfica toma o lugar do buquê: congela todos os vilões por 5 segundos.
// - O convidado inconveniente (bêbado, que arremessa garrafas) toma o lugar do chefe.
const FASE3 = {
    name: 'FASE 3', seed: 2028, theme: 'night', brideMode: 'wait',
    waitText: 'FECHOU TODOS OS FORNECEDORES?',
    win: {
        title: () => 'TUDO PRONTO!',
        icons: (couple) => { const h = coupleHeads(couple); return [h[0], 'brinde', h[1]]; },
        text: 'Fotógrafo, salão e buffet contratados! Mas você esqueceu de comprar o terno... e o grande dia começa amanhã cedo!'
    },
    ground: [
        { start: 0,    end: 760,  lift: 0 },
        { start: 760,  end: 1000, lift: 48 },
        // buraco de 260 px (1 nuvem)
        { start: 1260, end: 1760, lift: 0 },
        { start: 1760, end: 2060, lift: 64 },
        { start: 2060, end: 2360, lift: 96 },
        { start: 2360, end: 2700, lift: 48 },
        // buraco de 400 px (2 nuvens, alturas diferentes)
        { start: 3100, end: 3620, lift: 0 },
        { start: 3620, end: 3920, lift: 64 },
        { start: 3920, end: 4360, lift: 0 },
        // buraco de 280 px (1 nuvem)
        { start: 4640, end: 5060, lift: 48 },
        { start: 5060, end: 5360, lift: 96 },
        { start: 5360, end: 5860, lift: 48 },
        // buraco de 420 px (2 nuvens, alturas diferentes)
        { start: 6280, end: 6820, lift: 0 },
        { start: 6820, end: 7120, lift: 64 },
        // buraco de 260 px (1 nuvem)
        { start: 7380, end: 7920, lift: 0 },
        { start: 7920, end: 8160, lift: 48 },
        { start: 8160, end: LEVEL_LENGTH + 600, lift: 0 }
    ],
    plats: [
        { x: 300, y: 340, w: 160, type: 'brick' },
        { x: 560, y: 270, w: 160, type: 'brick' },
        { x: 780, y: 300, w: 140, type: 'brick' },
        { x: 1070, y: 350, w: 120, type: 'cloud' },
        { x: 1320, y: 340, w: 180, type: 'brick' },
        { x: 1600, y: 250, w: 150, type: 'brick' },
        { x: 1850, y: 250, w: 160, type: 'brick' },
        { x: 2150, y: 230, w: 160, type: 'brick' },
        { x: 2420, y: 300, w: 140, type: 'brick' },
        { x: 2760, y: 350, w: 120, type: 'cloud' },
        { x: 2960, y: 290, w: 120, type: 'cloud' },
        { x: 3180, y: 340, w: 180, type: 'brick' },
        { x: 3460, y: 260, w: 160, type: 'brick' },
        { x: 3710, y: 250, w: 160, type: 'brick' },
        { x: 4010, y: 340, w: 180, type: 'brick' },
        { x: 4440, y: 350, w: 120, type: 'cloud' },
        { x: 4710, y: 300, w: 150, type: 'brick' },
        { x: 5110, y: 250, w: 160, type: 'brick' },
        { x: 5460, y: 300, w: 150, type: 'brick' },
        { x: 5880, y: 300, w: 120, type: 'cloud' },
        { x: 6070, y: 370, w: 120, type: 'cloud' },
        { x: 6370, y: 340, w: 180, type: 'brick' },
        { x: 6640, y: 260, w: 160, type: 'brick' },
        { x: 6840, y: 260, w: 160, type: 'brick' },
        { x: 7190, y: 350, w: 120, type: 'cloud' },
        { x: 7470, y: 340, w: 180, type: 'brick' },
        { x: 7770, y: 270, w: 160, type: 'brick' },
        { x: 8070, y: 300, w: 160, type: 'brick' }
    ],
    items: [
        // câmeras fotográficas (congelam os vilões)
        { type: 'camera', x: 1930, y: 165 },
        { type: 'camera', x: 5190, y: 165 },
        { type: 'camera', x: 7850, y: 185 },
        { type: 'heart', x: 1410, y: 260 },
        { type: 'heart', x: 3540, y: 180 },
        { type: 'heart', x: 4785, y: 220 },
        { type: 'heart', x: 8460, y: 350 }
    ],
    enemies: [
        { x: 400,  minX: 320,  maxX: 740,  type: 'convidado' },
        { x: 1450, minX: 1300, maxX: 1740, type: 'cartao' },
        { x: 1900, minX: 1790, maxX: 2040, type: 'convidado' },
        { x: 2500, minX: 2380, maxX: 2680, type: 'parente' },
        { x: 3360, minX: 3140, maxX: 3600, type: 'cartao' },
        { x: 3760, minX: 3640, maxX: 3900, type: 'convidado' },
        { x: 4110, minX: 3950, maxX: 4340, type: 'cartao' },
        { x: 4860, minX: 4660, maxX: 5040, type: 'parente' },
        { x: 5560, minX: 5380, maxX: 5840, type: 'convidado' },
        { x: 6470, minX: 6300, maxX: 6800, type: 'cartao' },
        { x: 7620, minX: 7400, maxX: 7900, type: 'convidado' },
        { x: 8320, minX: 8180, maxX: 8570, type: 'parente' }
    ],

    // Final da fase: tudo fechado... mas o terno foi esquecido! (final preocupado, sem comemoração)
    finale: {
        script: [
            { t: 120, who: 'VOCÊ', text: 'Fotógrafo, salão e buffet... tudo fechado!' },
            { t: 280, who: 'AMOR', text: 'Que ótimo! E o seu terno, amor?' },
            { t: 430, who: 'VOCÊ', text: 'TERNO?! EU ESQUECI DE COMPRAR O TERNO!' }
        ],
        kneel: false,
        worried: true,
        title: () => 'E O TERNO?!'
    }
};

export default FASE3;
