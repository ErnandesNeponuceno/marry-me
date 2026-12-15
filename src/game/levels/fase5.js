/**
 * MARRY ME - Fase 5: dados do terreno, plataformas, itens, vilões e do final.
 * Os mesmos dados da fase 5 do jogo web.
 */
import { LEVEL_LENGTH } from '../core/config';
import { coupleHeads } from './couples';

// Fase 5: o casamento, ao pôr do sol.
// - Terreno parecido com o da fase 4, mas mais difícil: buracos maiores, mais plataformas que andam e mais vilões.
// - Na metade do percurso aparece o CANCELAMENTO (chefão, ver entities/boss.js): a câmera trava numa arena,
//   o céu fica avermelhado e ele só some quando a barra de vida zera.
// - O castelo vira um altar de casamento, com um padre que casa os dois (altar: true, ver world/altar.js).
const FASE5 = {
    name: 'FASE 5', seed: 2030, theme: 'sunset', brideMode: 'wait', altar: true,
    suitedPlayer: true,   // o noivo (ou a noiva, de terno branco) usa o terno do casamento (img/personagens/noivo-terno e noiva-terno)
    cardCool: 100,
    loveLabel: 'DISTÂNCIA ATÉ O ALTAR',
    boss: { at: 0.5, hp: 31 },   // aparece em 50% do percurso; 31 pontos de vida (cada beijo tira 1)
    waitText: 'O ALTAR ESTÁ PRONTO!',
    win: {
        title: (couple) => couple === 'lesbian' ? 'CASADAS!' : 'CASADOS!',
        icons: (couple) => { const h = coupleHeads(couple); return [h[0], 'anel', h[1], 'coracao']; },
        text: 'Do pedido ao altar, vocês venceram boletos, cartões, chefes e até o Cancelamento. Felizes para sempre!'
    },
    ground: [
        { start: 0,    end: 760,  lift: 0 },
        // buraco de 600 px (plataforma e 2 nuvens que sobem e descem)
        { start: 1360, end: 1860, lift: 0 },
        { start: 1860, end: 2160, lift: 64 },
        { start: 2160, end: 2460, lift: 96 },
        { start: 2460, end: 2800, lift: 48 },
        // buraco de 500 px (2 nuvens)
        // arena do Cancelamento: chão reto e longo, onde fica o gatilho de 50% do percurso (x = 4170)
        { start: 3300, end: 5100, lift: 0 },
        // buraco de 600 px (3 nuvens)
        { start: 5700, end: 6200, lift: 48 },
        { start: 6200, end: 6500, lift: 96 },
        { start: 6500, end: 7000, lift: 48 },
        // buraco de 600 px (3 nuvens)
        { start: 7600, end: 7950, lift: 0 },
        { start: 7950, end: 8200, lift: 64 },
        // buraco de 300 px (1 nuvem alta)
        { start: 8500, end: LEVEL_LENGTH + 600, lift: 0 }
    ],
    plats: [
        { x: 300,  y: 340, w: 160, type: 'brick' },
        { x: 560,  y: 270, w: 160, type: 'brick', move: { axis: 'x', range: 70, speed: 0.021, phase: 0 } },
        { x: 780,  y: 250, w: 140, type: 'brick' },
        { x: 1010, y: 350, w: 120, type: 'cloud', move: { axis: 'y', range: 40, speed: 0.028, phase: 0 } },
        { x: 1190, y: 285, w: 120, type: 'cloud', move: { axis: 'y', range: 40, speed: 0.028, phase: 1.5 } },
        { x: 1420, y: 340, w: 180, type: 'brick' },
        { x: 1700, y: 250, w: 150, type: 'brick', move: { axis: 'x', range: 80, speed: 0.021, phase: 1.5 } },
        { x: 1950, y: 250, w: 160, type: 'brick' },
        { x: 2250, y: 230, w: 160, type: 'brick' },
        { x: 2520, y: 300, w: 140, type: 'brick' },
        { x: 2860, y: 340, w: 120, type: 'cloud', move: { axis: 'y', range: 40, speed: 0.028, phase: 0 } },
        { x: 3050, y: 275, w: 120, type: 'cloud', move: { axis: 'y', range: 45, speed: 0.028, phase: 2 } },
        // antes da arena
        { x: 3380, y: 340, w: 160, type: 'brick' },
        { x: 3640, y: 265, w: 160, type: 'brick', move: { axis: 'x', range: 60, speed: 0.02, phase: 0.5 } },
        // dentro da arena: plataformas para desviar dos ataques e chegar aos itens
        { x: 3980, y: 320, w: 150, type: 'brick' },
        { x: 4250, y: 250, w: 170, type: 'brick', move: { axis: 'x', range: 70, speed: 0.02, phase: 2 } },
        { x: 4560, y: 320, w: 150, type: 'brick' },
        { x: 4760, y: 260, w: 130, type: 'brick' },
        { x: 5160, y: 350, w: 120, type: 'cloud', move: { axis: 'y', range: 40, speed: 0.028, phase: 0 } },
        { x: 5360, y: 265, w: 120, type: 'cloud', move: { axis: 'y', range: 40, speed: 0.028, phase: 1.5 } },
        { x: 5560, y: 335, w: 120, type: 'cloud', move: { axis: 'y', range: 35, speed: 0.028, phase: 3 } },
        { x: 5770, y: 300, w: 150, type: 'brick' },
        { x: 6170, y: 250, w: 160, type: 'brick', move: { axis: 'x', range: 80, speed: 0.021, phase: 0.8 } },
        { x: 6520, y: 300, w: 150, type: 'brick' },
        { x: 7060, y: 300, w: 120, type: 'cloud', move: { axis: 'y', range: 35, speed: 0.028, phase: 0 } },
        { x: 7250, y: 370, w: 120, type: 'cloud', move: { axis: 'y', range: 30, speed: 0.028, phase: 3.14 } },
        { x: 7440, y: 320, w: 120, type: 'cloud', move: { axis: 'y', range: 35, speed: 0.028, phase: 1.6 } },
        { x: 7660, y: 340, w: 180, type: 'brick' },
        { x: 7940, y: 265, w: 160, type: 'brick' },
        { x: 8290, y: 300, w: 120, type: 'cloud', move: { axis: 'y', range: 45, speed: 0.028, phase: 1.8 } }
    ],
    items: [
        { type: 'camera', x: 2030, y: 165 },
        { type: 'camera', x: 6250, y: 165 },
        // na arena: o buquê dá o poder (o contato machuca o Cancelamento) e a câmera o deixa parado por 5 s
        { type: 'bouquet', x: 4060, y: 250 },
        { type: 'camera', x: 4600, y: 235 },
        { type: 'heart', x: 1510, y: 260 },
        { type: 'heart', x: 3450, y: 260 },
        { type: 'heart', x: 4330, y: 170 },
        { type: 'heart', x: 5845, y: 220 },
        { type: 'heart', x: 7740, y: 260 }
    ],
    enemies: [
        { x: 400,  minX: 320,  maxX: 740,  type: 'convidado' },
        { x: 1500, minX: 1380, maxX: 1840, type: 'cartao' },
        { x: 1990, minX: 1880, maxX: 2140, type: 'convidado' },
        { x: 2560, minX: 2480, maxX: 2780, type: 'chefe' },
        { x: 3420, minX: 3330, maxX: 3700, type: 'cartao' },
        { x: 5800, minX: 5720, maxX: 6180, type: 'cartao' },
        { x: 6300, minX: 6220, maxX: 6480, type: 'chefe' },
        { x: 6720, minX: 6540, maxX: 6980, type: 'convidado' },
        { x: 7700, minX: 7620, maxX: 7940, type: 'cartao' },
        { x: 8000, minX: 7970, maxX: 8180, type: 'chefe' }
    ],

    // Final: o padre casa os dois no altar. A fala do padre depende do casal.
    finale: {
        script: [
            { t: 120, who: 'PADRE', text: 'Queridos amigos, estamos aqui reunidos para celebrar o amor!' },
            { t: 300, who: 'PADRE', text: 'Vocês prometem se amar e se respeitar, hoje e sempre?' },
            { t: 470, who: 'VOCÊ', text: 'SIM, EU ACEITO!' },
            { t: 600, who: 'AMOR', text: 'SIM, EU ACEITO!' },
            { t: 750, who: 'PADRE', text: (g, couple) => couple === 'lesbian' ? 'Eu as declaro casadas! Podem se beijar!' : (couple === 'gay' ? 'Eu os declaro casados! Podem se beijar!' : 'Eu os declaro marido e mulher! Podem se beijar!') }
        ],
        kneel: false,
        ringPose: 440,        // a partir daqui o noivo faz a pose de colocar a aliança (até o "SIM")
        calm: true,
        titleY: 52,           // o título fica no topo da tela, acima do balão do padre
        title: (couple) => couple === 'lesbian' ? 'CASADAS!' : 'CASADOS!'
    }
};

export default FASE5;
